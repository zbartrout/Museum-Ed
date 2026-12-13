const issueFilter = document.querySelector('[data-filter]');
if (issueFilter) {
    const list = document.getElementById(issueFilter.dataset.filter);
    const status = document.getElementById(list.id + '-status');
    const update = () => {
        const words = issueFilter.value.trim().toLowerCase().split(/\s+/);
        let visible = 0;
        for (const item of list.children) {
            item.hidden = !words.every(word => item.textContent.toLowerCase().includes(word));
            if (!item.hidden) visible += 1;
        }
        status.textContent = visible ? visible + ' issues' : 'No issues match your search.';
    };
    issueFilter.addEventListener('input', update);
    update();
}

const form = document.getElementById('collection-search');
if (form) {
    const query = document.getElementById('q');
    const collection = document.getElementById('collection-type');
    const results = document.getElementById('search-results');
    const status = document.getElementById('search-status');
    const params = new URLSearchParams(location.search);
    query.value = params.get('q') || '';
    collection.value = params.get('collection') || '';
    let catalog;
    let updateNumber = 0;

    async function search() {
        const request = ++updateNumber;
        const phrase = query.value.trim().toLowerCase();
        const words = phrase.split(/\s+/);
        results.replaceChildren();
        if (!phrase) {
            status.textContent = 'Enter a title, author, or keyword.';
            return;
        }
        status.textContent = 'Searching…';
        try {
            if (!catalog) {
                const response = await fetch('/collection-search.json');
                if (!response.ok) throw new Error('Search index unavailable');
                catalog = await response.json();
            }
            if (request !== updateNumber) return;
            const matches = [];
            for (const entry of catalog) {
                if (collection.value === 'Discussion') continue;
                if (collection.value === 'Writing' && entry.group !== 'Writing') continue;
                if (collection.value === 'Page' && entry.group !== 'Page') continue;
                if (collection.value === 'Docent' && !['Issue', 'Article'].includes(entry.group)) continue;
                if (collection.value === 'Research' && entry.group !== 'Research') continue;
                if (collection.value === 'Blog' && entry.group !== 'Blog') continue;
                const title = entry.title.toLowerCase();
                const metadata = (title + ' ' + entry.meta).toLowerCase();
                const fullText = metadata + ' ' + (entry.text || '').toLowerCase();
                if (words.every(word => fullText.includes(word))) {
                    const score = title.includes(phrase) ? 3 : words.every(word => metadata.includes(word)) ? 2 : 1;
                    matches.push({entry, score});
                }
            }
            matches.sort((a, b) => b.score - a.score);
            const fragment = document.createDocumentFragment();
            if (!collection.value || collection.value === 'Discussion') {
                const discussionItem = document.createElement('li');
                const discussionLink = document.createElement('a');
                const discussionMeta = document.createElement('p');
                discussionLink.href = '/discussion/archive/?q=' + encodeURIComponent(query.value.trim());
                discussionLink.textContent = 'Search discussion messages for “' + query.value.trim() + '”';
                discussionMeta.textContent = 'Discussion List · Live full-text archive';
                discussionItem.append(discussionLink, discussionMeta);
                fragment.append(discussionItem);
            }
            for (const {entry} of matches) {
                const item = document.createElement('li');
                const link = document.createElement('a');
                const meta = document.createElement('p');
                link.href = entry.url;
                link.textContent = entry.title;
                meta.textContent = [entry.group, entry.meta].filter(Boolean).join(' · ');
                item.append(link, meta);
                fragment.append(item);
            }
            results.append(fragment);
            const total = matches.length + ((!collection.value || collection.value === 'Discussion') ? 1 : 0);
            status.textContent = total ? total + (total === 1 ? ' result' : ' results') : 'No results match your search.';
        } catch {
            if (request === updateNumber) status.textContent = 'Search could not load. Please try again.';
        }
    }
    function submit() {
        const next = new URLSearchParams();
        if (query.value.trim()) next.set('q', query.value.trim());
        if (collection.value) next.set('collection', collection.value);
        history.replaceState(null, '', next.size ? '?' + next : location.pathname);
        search();
    }
    form.addEventListener('submit', event => {
        event.preventDefault();
        submit();
    });
    collection.addEventListener('change', submit);
    search();
}

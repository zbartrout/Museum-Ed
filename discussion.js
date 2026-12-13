const archiveRoot = 'https://www.museum-ed.org/cgi-bin/dada/mail.cgi';
const params = new URLSearchParams(location.search);
const query = params.get('q') || '';
const discussionForm = document.getElementById('discussion-search');
const discussionQuery = document.getElementById('discussion-query');
const discussionResults = document.getElementById('discussion-results');
const discussionStatus = document.getElementById('discussion-search-status');

function showDiscussionResults(value) {
    const words = value.trim();
    if (!words) {
        discussionResults.hidden = true;
        discussionStatus.textContent = '';
        return;
    }
    const search = new URLSearchParams({flavor: 'search_archive', list: 'talk', q: words});
    discussionResults.src = archiveRoot + '?' + search.toString();
    discussionResults.hidden = false;
    discussionStatus.textContent = 'Live discussion results for “' + words + '”';
    history.replaceState(null, '', '?q=' + encodeURIComponent(words));
}

if (discussionForm) {
    discussionQuery.value = query;
    discussionForm.addEventListener('submit', event => {
        event.preventDefault();
        showDiscussionResults(discussionQuery.value);
    });
    showDiscussionResults(query);
}

const messageFrame = document.getElementById('discussion-message');
if (messageFrame) {
    const archiveId = params.get('id');
    if (/^\d{14}$/.test(archiveId || '')) {
        messageFrame.src = archiveRoot + '/archive/talk/' + archiveId + '/';
    } else {
        document.getElementById('message-heading').textContent = 'Message unavailable';
        messageFrame.hidden = true;
    }
}

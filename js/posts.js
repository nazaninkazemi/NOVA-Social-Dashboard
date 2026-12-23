export function renderPosts(posts, users) {
    const postsContainer = document.getElementById("posts-container");

    if (!postsContainer) {
        console.error("Posts container not found.");
        return;
    }

    postsContainer.innerHTML = "";

    if (!posts || posts.length === 0) {
        postsContainer.innerHTML = `
            <p class="empty-message">No Results Found.</p>
        `;
        return;
    }

    posts.forEach(post => {
        const author = users.find(user => user.id === post.userId);
        const authorName = author ? author.name : "Unknown User";
        const username = author ? author.username : "unknown";

        const initials = authorName
            .split(" ")
            .map(word => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();

        const postCard = document.createElement("article");
        postCard.className = "post-card";

        postCard.innerHTML = `
            <div class="post-author">
                <div class="author-avatar">${initials}</div>

                <div>
                    <h4>${authorName}</h4>
                    <p>@${username}</p>
                </div>
            </div>

            <h3>${post.title}</h3>

            <p>${post.body}</p>

            <div class="post-footer">
                <span>Post #${post.id}</span>

                <button class="view-post" data-id="${post.id}">
                    View Details →
                </button>
            </div>
        `;

        postsContainer.appendChild(postCard);
    });
}
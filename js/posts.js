let currentPage = 1;
const postsPerPage = 6;

let currentPosts = [];
let currentUsers = [];

export function renderPosts(posts, users) {
    currentPosts = posts || [];
    currentUsers = users || [];
    currentPage = 1;

    renderCurrentPage();
}

function renderCurrentPage() {
    const postsContainer = document.getElementById("posts-container");

    if (!postsContainer) {
        console.error("Posts container not found.");
        return;
    }

    let pagination = document.getElementById("posts-pagination");

    if (!pagination) {
        pagination = document.createElement("div");
        pagination.id = "posts-pagination";
        pagination.className = "posts-pagination";
        postsContainer.insertAdjacentElement("afterend", pagination);

        pagination.addEventListener("click", event => {
            const button = event.target.closest("[data-page]");

            if (!button || button.disabled) return;

            currentPage = Number(button.dataset.page);
            renderCurrentPage();
        });
    }

    postsContainer.innerHTML = "";
    pagination.innerHTML = "";

    if (currentPosts.length === 0) {
        postsContainer.innerHTML =
            '<p class="empty-message">No Results Found.</p>';
        return;
    }

    const totalPages = Math.ceil(currentPosts.length / postsPerPage);

    const startIndex = (currentPage - 1) * postsPerPage;
    const pagePosts = currentPosts.slice(
        startIndex,
        startIndex + postsPerPage
    );

    pagePosts.forEach(post => {
        const author = currentUsers.find(
            user => user.id === post.userId
        );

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

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const pagination = document.getElementById("posts-pagination");

    if (!pagination || totalPages <= 1) return;

    const previousButton = document.createElement("button");
    previousButton.textContent = "Previous";
    previousButton.className = "page-button";
    previousButton.dataset.page = currentPage - 1;
    previousButton.disabled = currentPage === 1;

    pagination.appendChild(previousButton);

    for (let page = 1; page <= totalPages; page++) {
        const button = document.createElement("button");

        button.textContent = page;
        button.className = "page-button";

        if (page === currentPage) {
            button.classList.add("active");
        }

        button.dataset.page = page;
        pagination.appendChild(button);
    }

    const nextButton = document.createElement("button");
    nextButton.textContent = "Next";
    nextButton.className = "page-button";
    nextButton.dataset.page = currentPage + 1;
    nextButton.disabled = currentPage === totalPages;

    pagination.appendChild(nextButton);
}
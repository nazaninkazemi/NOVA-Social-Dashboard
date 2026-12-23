import { getPosts, getUsers, getTodos } from "./api.js";
import { renderPosts } from "./posts.js";
import { renderUsers } from "./users.js";
import { renderTodos } from "./todos.js";

let allPosts = [];
let allUsers = [];
let allTodos = [];

// Current task filter
let currentTodoFilter = "all";

// =====================================
// HELPER
// =====================================

function getElement(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = getElement(id);
    if (element) element.textContent = value;
}

// =====================================
// STATISTICS
// =====================================

function updateStatistics() {
    const completedTasks = allTodos.filter(
        todo => todo.completed
    ).length;

    const pendingTasks = allTodos.length - completedTasks;

    const completionRate = allTodos.length
        ? Math.round((completedTasks / allTodos.length) * 100)
        : 0;

    setText("total-posts", allPosts.length);
    setText("total-users", allUsers.length);
    setText("total-todos", allTodos.length);
    setText("completed-todos", completedTasks);

    setText("analytics-posts", allPosts.length);
    setText("analytics-users", allUsers.length);
    setText("analytics-completion", `${completionRate}%`);
    setText("chart-completion", `${completionRate}%`);

    setText("admin-total-posts", allPosts.length);
    setText("admin-total-users", allUsers.length);
    setText("admin-total-tasks", allTodos.length);

    const donut = getElement("task-donut");

    if (donut) {
        donut.style.background = `
            conic-gradient(
                #7354a8 0 ${completionRate}%,
                #c7a45b ${completionRate}% 100%
            )
        `;
    }

    setText("pending-todos", pendingTasks);
    setText("completed-percentage", `${completionRate}%`);

    updateMiniCharts();
}

// =====================================
// MINI GROWTH CHARTS
// =====================================

function createMiniChart(containerId, values) {
    const container = getElement(containerId);

    if (!container) return;

    container.innerHTML = "";

    const maxValue = Math.max(...values, 1);

    values.forEach((value, index) => {
        const bar = document.createElement("span");

        const height = Math.max(
            (value / maxValue) * 30,
            3
        );

        bar.style.height = `${height}px`;
        bar.style.width = "7px";
        bar.style.display = "block";
        bar.style.borderRadius = "3px";
        bar.style.background = "#7354a8";
        bar.style.opacity = index === values.length - 1
            ? "1"
            : "0.45";

        container.appendChild(bar);
    });
}

function updateMiniCharts() {
    const completed = allTodos.filter(
        todo => todo.completed
    ).length;

    createMiniChart("posts-mini-chart", [
        allPosts.length * 0.35,
        allPosts.length * 0.5,
        allPosts.length * 0.65,
        allPosts.length * 0.8,
        allPosts.length
    ]);

    createMiniChart("users-mini-chart", [
        allUsers.length * 0.35,
        allUsers.length * 0.5,
        allUsers.length * 0.65,
        allUsers.length * 0.8,
        allUsers.length
    ]);

    createMiniChart("tasks-mini-chart", [
        allTodos.length * 0.35,
        allTodos.length * 0.5,
        allTodos.length * 0.65,
        allTodos.length * 0.8,
        allTodos.length
    ]);

    createMiniChart("completed-mini-chart", [
        completed * 0.2,
        completed * 0.4,
        completed * 0.6,
        completed * 0.8,
        completed
    ]);

    setText("posts-growth-number", allPosts.length);
    setText("users-growth-number", allUsers.length);
    setText("tasks-growth-number", allTodos.length);
    setText("completed-growth-number", completed);
}

// =====================================
// ANALYTICS CHART
// =====================================

function renderAnalyticsCharts() {
    const chart = getElement("posts-chart");

    if (!chart) return;

    chart.innerHTML = "";

    const postsPerUser = allUsers.map(user => {
        const count = allPosts.filter(
            post => post.userId === user.id
        ).length;

        return {
            name: user.name,
            count
        };
    });

    const maxPosts = Math.max(
        ...postsPerUser.map(user => user.count),
        1
    );

    postsPerUser.forEach(user => {
        const percentage = (user.count / maxPosts) * 100;

        const row = document.createElement("div");

        row.style.display = "grid";
        row.style.gridTemplateColumns = "85px 1fr 25px";
        row.style.alignItems = "center";
        row.style.gap = "10px";
        row.style.marginBottom = "16px";

        const name = document.createElement("span");

        name.textContent = user.name.split(" ")[0];
        name.style.fontSize = "11px";
        name.style.color = "#92909b";
        name.style.overflow = "hidden";
        name.style.textOverflow = "ellipsis";
        name.style.whiteSpace = "nowrap";

        const track = document.createElement("div");

        track.style.height = "10px";
        track.style.background = "#eeeaf3";
        track.style.borderRadius = "20px";
        track.style.overflow = "hidden";

        const fill = document.createElement("div");

        fill.style.width = `${percentage}%`;
        fill.style.height = "100%";
        fill.style.background =
            "linear-gradient(90deg, #49316f, #9a7bc6)";
        fill.style.borderRadius = "20px";

        track.appendChild(fill);

        const count = document.createElement("strong");

        count.textContent = user.count;
        count.style.fontSize = "11px";
        count.style.color = "#49316f";

        row.append(name, track, count);
        chart.appendChild(row);
    });
}

// =====================================
// POSTS FILTER
// =====================================

function filterPosts() {
    const searchInput = getElement("search-input");
    const authorFilter = getElement("author-filter");

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const selectedAuthor = authorFilter
        ? authorFilter.value
        : "";

    const filteredPosts = allPosts.filter(post => {
        const matchesSearch = post.title
            .toLowerCase()
            .includes(searchText);

        const matchesAuthor = selectedAuthor === "" ||
            String(post.userId) === selectedAuthor;

        return matchesSearch && matchesAuthor;
    });

    renderPosts(filteredPosts, allUsers);
}

function setupAuthorFilter() {
    const authorFilter = getElement("author-filter");

    if (!authorFilter) return;

    authorFilter.innerHTML =
        '<option value="">All Authors</option>';

    allUsers.forEach(user => {
        const option = document.createElement("option");

        option.value = user.id;
        option.textContent = user.name;

        authorFilter.appendChild(option);
    });

    authorFilter.addEventListener("change", filterPosts);
}

function setupClearSearch() {
    const clearButton = getElement("clear-search-button");
    const searchInput = getElement("search-input");
    const authorFilter = getElement("author-filter");
    const globalSearch = getElement("global-search-input");

    if (!clearButton || !searchInput || !authorFilter) return;

    clearButton.addEventListener("click", () => {
        searchInput.value = "";
        authorFilter.value = "";

        if (globalSearch) {
            globalSearch.value = "";
        }

        renderPosts(allPosts, allUsers);
    });
}

// =====================================
// TASK FILTERS
// =====================================

function renderMainTodos() {
    let filteredTodos = allTodos;

    if (currentTodoFilter === "completed") {
        filteredTodos = allTodos.filter(
            todo => todo.completed
        );
    }

    if (currentTodoFilter === "pending") {
        filteredTodos = allTodos.filter(
            todo => !todo.completed
        );
    }

    renderTodos(
        filteredTodos,
        "todos-main-container",
        filteredTodos.length
    );

    // Update active filter button
    document.querySelectorAll(".task-filter").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentTodoFilter
        );
    });
}

function setupTodoFilters() {
    const filterButtons = document.querySelectorAll(".task-filter");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            currentTodoFilter = button.dataset.filter;

            renderMainTodos();
        });
    });
}

// =====================================
// POST DETAILS MODAL
// =====================================

function setupPostDetails() {
    const postsContainer = getElement("posts-container");
    const modal = getElement("post-modal");
    const closeModal = getElement("close-modal");
    const modalBody = getElement("modal-body");

    if (!postsContainer || !modal || !closeModal || !modalBody) {
        return;
    }

    postsContainer.addEventListener("click", async event => {
        const button = event.target.closest(".view-post");

        if (!button) return;

        const postId = button.dataset.id;

        modal.style.display = "flex";
        modalBody.innerHTML =
            "<p>Loading post details and comments...</p>";

        try {
            const [postResponse, commentsResponse] =
                await Promise.all([
                    fetch(
                        `https://jsonplaceholder.typicode.com/posts/${postId}`
                    ),
                    fetch(
                        `https://jsonplaceholder.typicode.com/posts/${postId}/comments`
                    )
                ]);

            if (!postResponse.ok || !commentsResponse.ok) {
                throw new Error("Unable to load post details.");
            }

            const post = await postResponse.json();
            const comments = await commentsResponse.json();

            const author = allUsers.find(
                user => user.id === post.userId
            );

            modalBody.innerHTML = `
                <h2>${post.title}</h2>

                <p>${post.body}</p>

                <p>
                    <strong>Author:</strong>
                    ${author ? author.name : "Unknown User"}
                </p>

                <hr>

                <h3>Comments (${comments.length})</h3>

                ${
                    comments.length
                        ? comments.map(comment => `
                            <div class="comment">
                                <h4>${comment.name}</h4>
                                <p>${comment.body}</p>
                                <small>${comment.email}</small>
                            </div>
                        `).join("")
                        : "<p>No comments found.</p>"
                }

                <button type="button" id="back-to-posts">
                    ← Back to Posts
                </button>
            `;

            const backButton = getElement("back-to-posts");

            backButton.addEventListener("click", () => {
                modal.style.display = "none";
            });

        } catch (error) {
            console.error("Post Details Error:", error);

            modalBody.innerHTML = `
                <p>Unable to load post details. Please try again.</p>

                <button type="button" id="back-to-posts">
                    ← Back to Posts
                </button>
            `;

            getElement("back-to-posts").addEventListener("click", () => {
                modal.style.display = "none";
            });
        }
    });

    closeModal.addEventListener("click", () => {
        modal.style.display = "none";
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.style.display = "none";
        }
    });
}

// =====================================
// USER PROFILES
// =====================================

function setupUserProfiles() {
    const containers = [
        getElement("users-container"),
        getElement("users-main-container")
    ];

    function closeProfile() {
        const modal = getElement("user-profile-modal");
        if (modal) modal.remove();
    }

    containers.forEach(container => {
        if (!container) return;

        container.addEventListener("click", event => {
            const button = event.target.closest(".view-profile");

            if (!button) return;

            const userId = Number(button.dataset.userId);

            const user = allUsers.find(
                item => item.id === userId
            );

            if (!user) return;

            const userPosts = allPosts.filter(
                post => post.userId === userId
            );

            closeProfile();

            const modal = document.createElement("div");
            modal.id = "user-profile-modal";
            modal.className = "modal";
            modal.style.display = "flex";

            modal.innerHTML = `
                <div class="modal-content">
                    <button
                        type="button"
                        class="close-modal"
                        id="close-user-profile">
                        &times;
                    </button>

                    <h2>${user.name}</h2>

                    <p><strong>Username:</strong> @${user.username}</p>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>City:</strong> ${user.address.city}</p>
                    <p><strong>Company:</strong> ${user.company.name}</p>

                    <p><strong>Website:</strong>
                        <a href="https://${user.website}" target="_blank" rel="noopener noreferrer">
                            ${user.website}
                        </a>
                    </p>

                    <hr>

                    <h3>All Posts by ${user.name}</h3>

                    <div class="user-profile-posts">
                        ${
                            userPosts.length
                                ? userPosts.map(post => `
                                    <article class="post-card">
                                        <h4>${post.title}</h4>
                                        <p>${post.body}</p>
                                    </article>
                                `).join("")
                                : "<p>No posts found.</p>"
                        }
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            getElement("close-user-profile")
                .addEventListener("click", closeProfile);

            modal.addEventListener("click", event => {
                if (event.target === modal) closeProfile();
            });
        });
    });
}

// =====================================
// THEME
// =====================================

function toggleTheme() {
    document.body.classList.toggle("dark-mode");
}

function setupThemeToggle() {
    const themeButton = getElement("theme-toggle");
    const settingsThemeButton =
        getElement("settings-theme-toggle");

    if (themeButton) {
        themeButton.addEventListener("click", toggleTheme);
    }

    if (settingsThemeButton) {
        settingsThemeButton.addEventListener(
            "click",
            toggleTheme
        );
    }
}

// =====================================
// DROPDOWN MENUS
// =====================================

function setupDropdownMenus() {
    const notificationButton =
        getElement("notifications-button");

    const notificationPanel =
        getElement("notifications-panel");

    const profileButton =
        getElement("profile-button");

    const profileMenu =
        getElement("profile-menu");

    if (
        !notificationButton ||
        !notificationPanel ||
        !profileButton ||
        !profileMenu
    ) return;

    function closeMenus() {
        notificationPanel.hidden = true;
        profileMenu.hidden = true;

        notificationButton.setAttribute(
            "aria-expanded",
            "false"
        );

        profileButton.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    notificationButton.addEventListener("click", event => {
        event.stopPropagation();

        const shouldOpen = notificationPanel.hidden;

        closeMenus();

        notificationPanel.hidden = !shouldOpen;

        notificationButton.setAttribute(
            "aria-expanded",
            String(shouldOpen)
        );
    });

    profileButton.addEventListener("click", event => {
        event.stopPropagation();

        const shouldOpen = profileMenu.hidden;

        closeMenus();

        profileMenu.hidden = !shouldOpen;

        profileButton.setAttribute(
            "aria-expanded",
            String(shouldOpen)
        );
    });

    document.addEventListener("click", event => {
        if (
            !notificationPanel.contains(event.target) &&
            !notificationButton.contains(event.target) &&
            !profileMenu.contains(event.target) &&
            !profileButton.contains(event.target)
        ) {
            closeMenus();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMenus();
    });
}

// =====================================
// MODALS
// =====================================

function setupModals() {
    const adminModal = getElement("admin-modal");
    const settingsModal = getElement("settings-modal");
    const helpModal = getElement("help-modal");

    if (!adminModal || !settingsModal || !helpModal) {
        return;
    }

    const notificationPanel =
        getElement("notifications-panel");

    const profileMenu = getElement("profile-menu");

    const notificationButton =
        getElement("notifications-button");

    const profileButton = getElement("profile-button");

    const allModals = [
        adminModal,
        settingsModal,
        helpModal
    ];

    function closeDropdowns() {
        if (notificationPanel) notificationPanel.hidden = true;
        if (profileMenu) profileMenu.hidden = true;

        if (notificationButton) {
            notificationButton.setAttribute(
                "aria-expanded",
                "false"
            );
        }

        if (profileButton) {
            profileButton.setAttribute(
                "aria-expanded",
                "false"
            );
        }
    }

    function closeAllModals() {
        allModals.forEach(modal => {
            modal.hidden = true;
            modal.style.display = "none";
        });
    }

    function openModal(modal) {
        closeDropdowns();
        closeAllModals();

        modal.hidden = false;
        modal.style.display = "flex";
    }

    function closeModal(modal) {
        modal.hidden = true;
        modal.style.display = "none";
    }

    // ADMIN

    function openAdmin() {
        openModal(adminModal);
    }

    const adminLink = getElement("nova-admin-link");
    const profileAdminLink = getElement("profile-admin-link");

    if (adminLink) {
        adminLink.addEventListener("click", event => {
            event.preventDefault();
            openAdmin();
        });
    }

    if (profileAdminLink) {
        profileAdminLink.addEventListener("click", event => {
            event.preventDefault();
            openAdmin();
        });
    }

    const sidebarProfile =
        document.querySelector(".sidebar-profile");

    if (sidebarProfile) {
        sidebarProfile.style.cursor = "pointer";
        sidebarProfile.setAttribute("role", "button");
        sidebarProfile.setAttribute("tabindex", "0");

        sidebarProfile.addEventListener("click", openAdmin);

        sidebarProfile.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openAdmin();
            }
        });
    }

    const closeAdmin = getElement("close-admin");

    if (closeAdmin) {
        closeAdmin.addEventListener("click", () => {
            closeModal(adminModal);
        });
    }

    adminModal.addEventListener("click", event => {
        if (event.target === adminModal) {
            closeModal(adminModal);
        }
    });

    // ADMIN REFRESH

    const refreshButton =
        getElement("admin-refresh-button");

    if (refreshButton) {
        refreshButton.addEventListener("click", async () => {
            refreshButton.textContent = "Refreshing...";
            refreshButton.disabled = true;

            try {
                const [posts, users, todos] =
                    await Promise.all([
                        getPosts(),
                        getUsers(),
                        getTodos()
                    ]);

                allPosts = posts;
                allUsers = users;
                allTodos = todos;

                updateStatistics();
                renderAnalyticsCharts();

                renderPosts(allPosts, allUsers);

                renderUsers(allUsers, "users-container", 5);
                renderUsers(allUsers, "users-main-container");

                renderTodos(allTodos, "todos-container", 8);
                renderMainTodos();

                refreshButton.textContent =
                    "Dashboard Refreshed";

            } catch (error) {
                console.error("Refresh Error:", error);
                refreshButton.textContent = "Refresh Failed";

            } finally {
                refreshButton.disabled = false;

                setTimeout(() => {
                    refreshButton.textContent =
                        "Refresh Dashboard";
                }, 1500);
            }
        });
    }

    // ADMIN SETTINGS AND HELP

    const adminSettings = getElement("admin-settings-button");
    const adminHelp = getElement("admin-help-button");

    if (adminSettings) {
        adminSettings.addEventListener("click", () => {
            openModal(settingsModal);
        });
    }

    if (adminHelp) {
        adminHelp.addEventListener("click", () => {
            openModal(helpModal);
        });
    }

    // SETTINGS

    [
        "settings-link",
        "profile-settings-link"
    ].forEach(id => {
        const link = getElement(id);

        if (link) {
            link.addEventListener("click", event => {
                event.preventDefault();
                openModal(settingsModal);
            });
        }
    });

    const closeSettings = getElement("close-settings");

    if (closeSettings) {
        closeSettings.addEventListener("click", () => {
            closeModal(settingsModal);
        });
    }

    settingsModal.addEventListener("click", event => {
        if (event.target === settingsModal) {
            closeModal(settingsModal);
        }
    });

    // HELP

    const helpLink = getElement("help-link");

    if (helpLink) {
        helpLink.addEventListener("click", event => {
            event.preventDefault();
            openModal(helpModal);
        });
    }

    const closeHelp = getElement("close-help");

    if (closeHelp) {
        closeHelp.addEventListener("click", () => {
            closeModal(helpModal);
        });
    }

    helpModal.addEventListener("click", event => {
        if (event.target === helpModal) {
            closeModal(helpModal);
        }
    });

    // HELP ACCORDION

    helpModal.querySelectorAll(".help-question").forEach(button => {
        button.addEventListener("click", () => {
            const card = button.closest(".help-card");
            const answer = card.querySelector(".help-answer");

            const shouldOpen = answer.hidden;

            helpModal.querySelectorAll(".help-card").forEach(otherCard => {
                otherCard.classList.remove("is-open");

                const otherAnswer =
                    otherCard.querySelector(".help-answer");

                const otherButton =
                    otherCard.querySelector(".help-question");

                otherAnswer.hidden = true;

                otherButton.setAttribute(
                    "aria-expanded",
                    "false"
                );
            });

            if (shouldOpen) {
                answer.hidden = false;
                button.setAttribute("aria-expanded", "true");
                card.classList.add("is-open");
            }
        });
    });

    // HELP NAVIGATION

    helpModal.querySelectorAll(".help-navigation[href]").forEach(link => {
        link.addEventListener("click", () => {
            closeModal(helpModal);
        });
    });

    const helpSettingsLink =
        getElement("help-settings-link");

    if (helpSettingsLink) {
        helpSettingsLink.addEventListener("click", () => {
            openModal(settingsModal);
        });
    }

    // COMPACT MODE

    const compactToggle =
        getElement("compact-mode-toggle");

    if (compactToggle) {
        const savedCompactMode =
            localStorage.getItem("nova-compact-mode") === "true";

        document.body.classList.toggle(
            "compact-mode",
            savedCompactMode
        );

        compactToggle.checked = savedCompactMode;

        compactToggle.addEventListener("change", event => {
            const isCompact = event.target.checked;

            document.body.classList.toggle(
                "compact-mode",
                isCompact
            );

            localStorage.setItem(
                "nova-compact-mode",
                String(isCompact)
            );
        });
    }

    // ESCAPE

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeAllModals();
    });
}

// =====================================
// NAVIGATION
// =====================================

function setupNavigation() {
    const viewSections = {
        dashboard: "posts-section",
        posts: "posts-section",
        analytics: "analytics-section",
        explore: "explore-section",
        users: "users-main-section",
        tasks: "tasks-main-section"
    };

    function showView(viewName) {
        const targetId = viewSections[viewName];

        if (!targetId) return;

        Object.values(viewSections).forEach(id => {
            const section = document.getElementById(id);

            if (section) {
                section.hidden = true;
            }
        });

        const targetSection = document.getElementById(targetId);

        if (targetSection) {
            targetSection.hidden = false;
        }

        document.querySelectorAll("[data-view]").forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.view === viewName
            );
        });
    }

    document.querySelectorAll("[data-view]").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();

            const viewName = link.dataset.view;

            showView(viewName);
        });
    });

    showView("posts");
}

// =====================================
// GLOBAL SEARCH
// =====================================

function setupGlobalSearch() {
    const globalSearch =
        getElement("global-search-input");

    if (!globalSearch) return;

    globalSearch.addEventListener("input", () => {
        const searchInput = getElement("search-input");

        if (!searchInput) return;

        searchInput.value = globalSearch.value;
        filterPosts();
    });
}

// =====================================
// LOAD DASHBOARD
// =====================================

async function loadDashboard() {
    try {
        const [posts, users, todos] =
            await Promise.all([
                getPosts(),
                getUsers(),
                getTodos()
            ]);

        allPosts = posts;
        allUsers = users;
        allTodos = todos;

        updateStatistics();
        renderAnalyticsCharts();

        renderPosts(allPosts, allUsers);

        renderUsers(allUsers, "users-container", 5);
        renderUsers(allUsers, "users-main-container");

        renderTodos(allTodos, "todos-container", 8);

        // Show all tasks when dashboard first loads
        currentTodoFilter = "all";
        renderMainTodos();

        setupTodoFilters();
        setupAuthorFilter();
        setupPostDetails();
        setupThemeToggle();
        setupUserProfiles();
        setupDropdownMenus();
        setupModals();
        setupNavigation();
        setupGlobalSearch();
        setupClearSearch();

        const searchInput = getElement("search-input");

        if (searchInput) {
            searchInput.addEventListener(
                "input",
                filterPosts
            );
        }

        // Update task lists and statistics when a checkbox changes
        document.addEventListener("todoUpdated", () => {
            updateStatistics();

            renderTodos(allTodos, "todos-container", 8);
            renderMainTodos();
        });

    } catch (error) {
        console.error("Dashboard Error:", error);

        const postsContainer = getElement("posts-container");
        const usersContainer = getElement("users-container");
        const todosContainer = getElement("todos-container");
        const mainTodosContainer = getElement("todos-main-container");

        if (postsContainer) {
            postsContainer.innerHTML =
                "<p>Unable to load posts.</p>";
        }

        if (usersContainer) {
            usersContainer.innerHTML =
                "<p>Unable to load users.</p>";
        }

        if (todosContainer) {
            todosContainer.innerHTML =
                "<p>Unable to load tasks.</p>";
        }

        if (mainTodosContainer) {
            mainTodosContainer.innerHTML =
                "<p>Unable to load tasks.</p>";
        }
    }
}

loadDashboard();
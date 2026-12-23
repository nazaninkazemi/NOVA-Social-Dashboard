export function renderUsers(users, containerId = "users-container", limit = Infinity) {
    const usersContainer = document.getElementById(containerId);

    if (!usersContainer) return;

    usersContainer.innerHTML = "";

    if (!users || users.length === 0) {
        usersContainer.innerHTML =
            '<p class="empty-message">No users found.</p>';
        return;
    }

    users.slice(0, limit).forEach(user => {
        const initials = user.name
            .split(" ")
            .map(word => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();

        const userCard = document.createElement("div");
        userCard.className = "user-item";

        userCard.innerHTML = `
            <div class="user-avatar">${initials}</div>

            <div class="user-info">
                <h4>${user.name}</h4>
                <p>@${user.username}</p>
                <p>${user.email}</p>

                <button
                    type="button"
                    class="view-profile"
                    data-user-id="${user.id}">
                    View Profile →
                </button>
            </div>
        `;

        usersContainer.appendChild(userCard);
    });
}
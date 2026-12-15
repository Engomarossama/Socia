// ========================================
// SOCIA - COMPLETE SOCIAL MEDIA PROTOTYPE
// ========================================


// 1. LOAD SAVED DATA

let profile = JSON.parse(
    localStorage.getItem("sociaProfile") || "{}"
);

profile.username = profile.username || "مستخدم Socia";
profile.bio = profile.bio || "أهلاً بيكم في حسابي على Socia 👋";
profile.isPrivate = profile.isPrivate || false;

let posts = JSON.parse(
    localStorage.getItem("sociaPosts") || "[]"
);

// إصلاح بيانات المنشورات القديمة
posts.forEach(item => {
    if (!Array.isArray(item.comments)) {
        item.comments = [];
    }

    if (typeof item.likes !== "number") {
        item.likes = 0;
    }

    if (typeof item.liked !== "boolean") {
        item.liked = false;
    }

    if (typeof item.commentsDisabled !== "boolean") {
        item.commentsDisabled = false;
    }
});


// 2. SAVE FUNCTIONS

function savePosts() {
    try {
        localStorage.setItem("sociaPosts", JSON.stringify(posts));
        return true;
    } catch (error) {
        alert("المساحة المخزنة امتلت! احذف بعض المنشورات أو استخدم ملفات أصغر.");
        return false;
    }
}

function saveProfile() {
    try {
        localStorage.setItem("sociaProfile", JSON.stringify(profile));
        return true;
    } catch (error) {
        alert("مقدرتش أحفظ البروفايل، المساحة ممتلئة.");
        return false;
    }
}


// 3. MAIN ELEMENTS

const postButton = document.querySelector(".create-post button");
const postInput = document.querySelector(".create-post textarea");
const feed = document.querySelector(".feed");

const postMedia = document.getElementById("postMedia");
const mediaName = document.getElementById("mediaName");
const mediaPreview = document.getElementById("mediaPreview");

const postCount = document.getElementById("postCount");

let selectedMedia = null;
let previewURL = null;


// 4. DISPLAY POSTS

function displayPosts() {

    if (!feed) return;

    feed.querySelectorAll(".post").forEach(post => post.remove());

    posts.forEach((item, index) => {

        const post = document.createElement("article");
        post.className = "post";

        // Username
        const username = document.createElement("h4");
        username.textContent = item.username || "مستخدم Socia";
        post.appendChild(username);

        // Post Text
        if (item.text) {
            const content = document.createElement("p");
            content.textContent = item.text;
            post.appendChild(content);
        }

        // Post Image
        if (item.media && item.mediaType === "image") {

            const image = document.createElement("img");

            image.src = item.media;
            image.alt = "صورة المنشور";
            image.style.maxWidth = "100%";
            image.style.maxHeight = "350px";
            image.style.borderRadius = "12px";

            post.appendChild(image);
        }

        // Post Video
        if (item.media && item.mediaType === "video") {

            const video = document.createElement("video");

            video.src = item.media;
            video.controls = true;
            video.style.maxWidth = "100%";
            video.style.maxHeight = "350px";

            post.appendChild(video);
        }

        // Like Button
        const likeButton = document.createElement("button");

        likeButton.textContent = item.liked
            ? "❤️ إعجاب " + item.likes
            : "♡ إعجاب " + item.likes;

        likeButton.addEventListener("click", function() {

            item.liked = !item.liked;
            item.likes += item.liked ? 1 : -1;

            savePosts();
            displayPosts();

        });

        post.appendChild(likeButton);

        // Delete Post Button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "🗑️ حذف المنشور";

        deleteButton.addEventListener("click", function() {

            if (!confirm("هل أنت متأكد من حذف المنشور؟")) {
                return;
            }

            posts.splice(index, 1);

            savePosts();
            displayPosts();

        });

        post.appendChild(deleteButton);

        // Comments Lock Button
        const commentToggle = document.createElement("button");

        commentToggle.textContent = item.commentsDisabled
            ? "🔓 فتح التعليقات"
            : "🔒 قفل التعليقات";

        commentToggle.addEventListener("click", function() {

            item.commentsDisabled = !item.commentsDisabled;

            savePosts();
            displayPosts();

        });

        post.appendChild(commentToggle);

        // Comments Section
        const commentsSection = document.createElement("div");
        commentsSection.className = "comments-section";

        const commentsTitle = document.createElement("h4");

        commentsTitle.textContent =
            "التعليقات (" + item.comments.length + ")";

        commentsSection.appendChild(commentsTitle);

        // Display Comments
        item.comments.forEach((comment, commentIndex) => {

            const commentBox = document.createElement("div");
            commentBox.className = "comment";

            const commentUsername = document.createElement("strong");

            commentUsername.textContent =
                comment.username || "مستخدم Socia";

            const commentText = document.createElement("p");
            commentText.textContent = comment.text;

            commentBox.appendChild(commentUsername);
            commentBox.appendChild(commentText);

            // Delete Comment
            const deleteComment = document.createElement("button");

            deleteComment.textContent = "حذف التعليق";

            deleteComment.addEventListener("click", function() {

                if (!confirm("هل تريد حذف هذا التعليق؟")) {
                    return;
                }

                item.comments.splice(commentIndex, 1);

                savePosts();
                displayPosts();

            });

            commentBox.appendChild(deleteComment);
            commentsSection.appendChild(commentBox);

        });

        // Add Comment
        if (item.commentsDisabled) {

            const lockedMessage = document.createElement("p");

            lockedMessage.textContent =
                "🔒 التعليقات مغلقة على هذا المنشور.";

            commentsSection.appendChild(lockedMessage);

        } else {

            const commentInput = document.createElement("input");

            commentInput.type = "text";
            commentInput.placeholder = "اكتب تعليقك...";
            commentInput.className = "comment-input";

            const commentButton = document.createElement("button");

            commentButton.type = "button";
            commentButton.textContent = "إضافة تعليق";

            commentButton.addEventListener("click", function() {

                const commentText = commentInput.value.trim();

                if (!commentText) {
                    alert("اكتب تعليق الأول!");
                    return;
                }

                item.comments.push({
                    username: profile.username,
                    text: commentText
                });

                savePosts();
                displayPosts();

            });

            // إضافة التعليق بالضغط على Enter
            commentInput.addEventListener("keydown", function(event) {

                if (event.key === "Enter") {
                    commentButton.click();
                }

            });

            commentsSection.appendChild(commentInput);
            commentsSection.appendChild(commentButton);

        }

        post.appendChild(commentsSection);
        feed.appendChild(post);

    });

    if (postCount) {
        postCount.textContent = posts.length;
    }

}


// 5. MEDIA SELECTION

if (postMedia) {

    postMedia.addEventListener("change", function() {

        const file = this.files[0];

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = null;
        }

        mediaPreview.innerHTML = "";
        selectedMedia = null;

        if (!file) {
            mediaName.textContent = "لم يتم اختيار ملف";
            return;
        }

        if (!file.type.startsWith("image/") &&
            !file.type.startsWith("video/")) {

            alert("اختار صورة أو فيديو صحيح.");

            this.value = "";
            mediaName.textContent = "لم يتم اختيار ملف";

            return;
        }

        const maxSize = file.type.startsWith("image/")
            ? 2 * 1024 * 1024
            : 5 * 1024 * 1024;

        if (file.size > maxSize) {

            alert("حجم الملف أكبر من الحد المسموح.");

            this.value = "";
            mediaName.textContent = "لم يتم اختيار ملف";

            return;
        }

        selectedMedia = file;

        mediaName.textContent = "تم اختيار: " + file.name;

        previewURL = URL.createObjectURL(file);

        if (file.type.startsWith("image/")) {

            const image = document.createElement("img");

            image.src = previewURL;
            image.style.maxWidth = "100%";
            image.style.maxHeight = "250px";
            image.style.borderRadius = "12px";

            mediaPreview.appendChild(image);

        } else {

            const video = document.createElement("video");

            video.src = previewURL;
            video.controls = true;
            video.style.maxWidth = "100%";
            video.style.maxHeight = "250px";

            mediaPreview.appendChild(video);

        }

    });

}


// 6. PUBLISH POSTS

if (postButton && postInput && postMedia) {

    postButton.addEventListener("click", function() {

        const postText = postInput.value.trim();

        if (postText === "" && !selectedMedia) {

            alert("اكتب حاجة أو اختار صورة أو فيديو الأول!");

            return;
        }

        const file = selectedMedia;

        function publishPost(mediaData = null, mediaType = null) {

            posts.unshift({

                username: profile.username,
                text: postText,
                media: mediaData,
                mediaType: mediaType,
                likes: 0,
                liked: false,
                comments: [],
                commentsDisabled: false

            });

            // لو التخزين فشل (المساحة امتلت) نلغي المنشور
            if (!savePosts()) {
                posts.shift();
                return;
            }

            displayPosts();

            postInput.value = "";
            postMedia.value = "";

            mediaName.textContent = "لم يتم اختيار ملف";
            mediaPreview.innerHTML = "";

            if (previewURL) {
                URL.revokeObjectURL(previewURL);
                previewURL = null;
            }

            selectedMedia = null;

        }

        if (file) {

            const reader = new FileReader();

            reader.onload = function(event) {

                const mediaType = file.type.startsWith("image/")
                    ? "image"
                    : "video";

                publishPost(event.target.result, mediaType);

            };

            reader.onerror = function() {
                alert("حصل خطأ أثناء قراءة الملف.");
            };

            reader.readAsDataURL(file);

        } else {

            publishPost();

        }

    });

}


// 7. DARK MODE

const themeButton = document.getElementById("themeButton");

if (themeButton) {

    if (localStorage.getItem("sociaTheme") === "dark") {

        document.body.classList.add("dark-mode");

        themeButton.textContent = "☀️ الوضع الفاتح";

    }

    themeButton.addEventListener("click", function() {

        document.body.classList.toggle("dark-mode");

        const isDark = document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "sociaTheme",
            isDark ? "dark" : "light"
        );

        themeButton.textContent = isDark
            ? "☀️ الوضع الفاتح"
            : "🌙 الوضع الليلي";

    });

}


// 8. PROFILE SYSTEM

const profileImage = document.getElementById("profileImage");
const imageUpload = document.getElementById("imageUpload");
const editProfileButton = document.getElementById("editProfile");

const profileUsername = document.getElementById("profileUsername");
const profileBio = document.getElementById("profileBio");

if (profileUsername) {
    profileUsername.textContent = profile.username;
}

if (profileBio) {
    profileBio.textContent = profile.bio;
}

if (profileImage && profile.image) {
    profileImage.src = profile.image;
}


// Edit Profile

if (editProfileButton) {

    editProfileButton.addEventListener("click", function() {

        const oldUsername = profile.username;

        const newUsername = prompt(
            "اكتب اسم المستخدم:",
            profile.username
        );

        if (newUsername === null) return;

        const newBio = prompt(
            "اكتب نبذة عنك:",
            profile.bio
        );

        if (newBio === null) return;

        profile.username = newUsername.trim() || "مستخدم Socia";
        profile.bio = newBio.trim();

        if (profileUsername) {
            profileUsername.textContent = profile.username;
        }

        if (profileBio) {
            profileBio.textContent = profile.bio;
        }

        saveProfile();

        // تحديث الاسم القديم في المنشورات والتعليقات
        posts.forEach(item => {

            if (item.username === oldUsername) {
                item.username = profile.username;
            }

            item.comments.forEach(comment => {
                if (comment.username === oldUsername) {
                    comment.username = profile.username;
                }
            });

        });

        savePosts();
        displayPosts();

    });

}


// Profile Image

if (imageUpload) {

    imageUpload.addEventListener("change", function() {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            alert("اختار ملف صورة صحيح.");

            this.value = "";

            return;
        }

        if (file.size > 2 * 1024 * 1024) {

            alert("الصورة لازم تكون أقل من 2 ميجابايت.");

            this.value = "";

            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {

            if (profileImage) {
                profileImage.src = event.target.result;
            }

            profile.image = event.target.result;

            saveProfile();

        };

        reader.onerror = function() {
            alert("حصل خطأ أثناء قراءة الصورة.");
        };

        reader.readAsDataURL(file);

    });

}


// 9. ACCOUNT PRIVACY

const privacyToggle = document.getElementById("privacyToggle");

if (privacyToggle) {

    privacyToggle.value = profile.isPrivate ? "private" : "public";

    privacyToggle.addEventListener("change", function() {

        profile.isPrivate = this.value === "private";

        saveProfile();

        alert(
            profile.isPrivate
                ? "تم تحويل الحساب إلى خاص 🔒"
                : "تم تحويل الحساب إلى عام 🌍"
        );

    });

}


// 10. FOLLOW SYSTEM

let following = JSON.parse(
    localStorage.getItem("sociaFollowing") || "[]"
);

function saveFollowing() {

    localStorage.setItem(
        "sociaFollowing",
        JSON.stringify(following)
    );

}


// 11. DEMO USERS

const demoUsers = [

    {
        id: 1,
        username: "Ahmed",
        bio: "Welcome to my profile 👋"
    },

    {
        id: 2,
        username: "Mohamed",
        bio: "Love technology 💻"
    },

    {
        id: 3,
        username: "Ali",
        bio: "Living my life 🚀"
    }

];


// 12. DISPLAY USERS

const usersList = document.getElementById("usersList");

const followingCount = document.querySelector(
    ".profile-stats span:nth-child(3) strong"
);

function updateFollowingCount() {

    if (followingCount) {
        followingCount.textContent = following.length;
    }

}

function displayUsers() {

    if (!usersList) return;

    usersList.innerHTML = "";

    demoUsers.forEach(user => {

        const userCard = document.createElement("div");
        userCard.className = "user-card";

        const username = document.createElement("h4");
        username.textContent = user.username;

        const bio = document.createElement("p");
        bio.textContent = user.bio;

        const followButton = document.createElement("button");

        function updateFollowButton() {

            followButton.textContent = following.includes(user.id)
                ? "إلغاء المتابعة"
                : "متابعة";

        }

        updateFollowButton();

        followButton.addEventListener("click", function() {

            if (following.includes(user.id)) {

                following = following.filter(id => id !== user.id);

            } else {

                following.push(user.id);

            }

            saveFollowing();

            updateFollowButton();
            updateFollowingCount();

        });

        userCard.appendChild(username);
        userCard.appendChild(bio);
        userCard.appendChild(followButton);

        usersList.appendChild(userCard);

    });

    updateFollowingCount();

}


// 13. MESSAGES SYSTEM

let conversations = JSON.parse(
    localStorage.getItem("sociaMessages") || "{}"
);

function saveConversations() {

    localStorage.setItem(
        "sociaMessages",
        JSON.stringify(conversations)
    );

}


// 14. DISPLAY CONVERSATIONS

const conversationsList = document.getElementById("conversationsList");
const chatHeader = document.getElementById("chatHeader");
const chatMessages = document.getElementById("chatMessages");

let activeChat = null;

function displayConversations() {

    if (!conversationsList) return;

    conversationsList.innerHTML = "";

    demoUsers.forEach(user => {

        const conversationButton = document.createElement("button");

        conversationButton.textContent = user.username;

        conversationButton.style.display = "block";
        conversationButton.style.width = "100%";
        conversationButton.style.padding = "12px";
        conversationButton.style.marginBottom = "8px";
        conversationButton.style.cursor = "pointer";

        conversationButton.addEventListener("click", function() {

            activeChat = user.id;

            if (chatHeader) {
                chatHeader.textContent = "المحادثة مع " + user.username;
            }

            displayMessages();

        });

        conversationsList.appendChild(conversationButton);

    });

}


// 15. DISPLAY MESSAGES

function displayMessages() {

    if (!chatMessages || activeChat === null) return;

    chatMessages.innerHTML = "";

    const messages = conversations[activeChat] || [];

    messages.forEach(message => {

        const messageBox = document.createElement("div");

        messageBox.className = "message-box my-message";

        const messageText = document.createElement("p");
        messageText.textContent = message.text;

        const messageTime = document.createElement("small");
        messageTime.textContent = message.time;

        messageBox.appendChild(messageText);
        messageBox.appendChild(messageTime);

        chatMessages.appendChild(messageBox);

    });

    chatMessages.scrollTop = chatMessages.scrollHeight;

}


// 16. SEND MESSAGES

const messageInput = document.getElementById("messageInput");
const sendMessage = document.getElementById("sendMessage");

if (sendMessage && messageInput) {

    sendMessage.addEventListener("click", function() {

        if (activeChat === null) {
            alert("اختار محادثة الأول");
            return;
        }

        const text = messageInput.value.trim();

        if (text === "") return;

        if (!conversations[activeChat]) {
            conversations[activeChat] = [];
        }

        conversations[activeChat].push({

            text: text,
            time: new Date().toLocaleTimeString("ar-EG", {
                hour: "2-digit",
                minute: "2-digit"
            })

        });

        saveConversations();

        messageInput.value = "";

        displayMessages();

    });

    // إرسال الرسالة بالضغط على Enter
    messageInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            sendMessage.click();
        }

    });

}


// 17. START SOCIA (لازم يكون في الآخر بعد تعريف كل حاجة)

displayPosts();
displayUsers();
displayConversations();
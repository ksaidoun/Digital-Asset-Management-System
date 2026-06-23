/* global Chart, CS449, CS490, megamind, megamindDoom, sonicThumbnail */
(function () {
    "use strict";

    const dom = {
        sideNav: document.getElementById("mySidenav"),
        sideNavCloseButton: document.getElementById("sideNavCloseButton"),
        menuToggle: document.getElementById("menuToggle"),
        navLinks: Array.from(document.querySelectorAll("[data-view-target]")),
        views: {
            DAM: document.getElementById("DAM"),
            contentWorkflow: document.getElementById("contentWorkflow"),
            analyticsPage: document.getElementById("analyticsPage")
        },
        assetModal: document.getElementById("myModal"),
        assetModalCloseButton: document.getElementById("assetModalCloseButton"),
        assetModalFileName: document.getElementById("modalFileName"),
        assetModalFileDesc: document.getElementById("modalFileDesc"),
        assetModalTags: document.getElementById("modalTags"),
        assetModalId: document.getElementById("modalID"),
        assetModalSaveButton: document.getElementById("saveChanges"),
        tagSearchContainer: document.getElementById("tagSearchContainer"),
        searchTagList: document.getElementById("searchTagList"),
        tagSearchInput: document.getElementById("tagSearch"),
        tagContainer: document.getElementById("tagContainer"),
        createTagList: document.getElementById("createTagList"),
        tagInput: document.getElementById("tagInput"),
        fileInput: document.getElementById("fileInput"),
        fileDescInput: document.getElementById("fileDesc"),
        autoTagInput: document.getElementById("autoTag"),
        uploadButton: document.getElementById("uploadButton"),
        quickCreateInput: document.getElementById("quickCreateText"),
        quickCreateButton: document.getElementById("quickCreateButton"),
        previewPanel: document.getElementById("imageContainer"),
        statusMessage: document.getElementById("statusMessage"),
        assetGrid: document.getElementById("gamer"),
        averageMetric: document.getElementById("average"),
        assetCountMetric: document.getElementById("numberOfDocuments"),
        storageMetric: document.getElementById("storageUsed"),
        chartCount: document.getElementById("myPieChart"),
        chartStorage: document.getElementById("myPieChart2"),
        taskInput: document.getElementById("taskInput"),
        addTaskButton: document.getElementById("addTaskButton"),
        taskList: document.getElementById("taskList"),
        workflowModal: document.getElementById("modal"),
        workflowModalCloseButton: document.getElementById("workflowModalCloseButton"),
        subtaskInput: document.getElementById("subtaskInput"),
        addSubtaskButton: document.getElementById("addSubtaskButton"),
        subtaskList: document.getElementById("subtaskList")
    };

    const state = {
        assets: [],
        nextAssetId: 0,
        createTags: [],
        searchTags: []
    };

    const workflowState = {
        tasks: [],
        activeTaskId: null
    };

    const charts = {
        count: null,
        storage: null
    };

    function normalizeTag(value) {
        return value.trim();
    }

    function hasTag(list, value) {
        const target = value.toLowerCase();
        return list.some(function(entry) {
            return entry.toLowerCase() === target;
        });
    }

    function formatStorage(bytes) {
        if (bytes >= 1099511627776) {
            return (Math.round((bytes * 100) / 1099511627776) / 100).toString() + "TB";
        }

        if (bytes >= 1073741824) {
            return (Math.round((bytes * 100) / 1073741824) / 100).toString() + "GB";
        }

        if (bytes >= 1048576) {
            return (Math.round((bytes * 100) / 1048576) / 100).toString() + "MB";
        }

        if (bytes >= 1024) {
            return (Math.round((bytes * 100) / 1024) / 100).toString() + "KB";
        }

        return bytes + " Bytes";
    }

    function listToString(list) {
        return list.join(", ");
    }

    function splitTags(rawValue) {
        return rawValue
            .split(",")
            .map(function(tag) {
                return tag.trim();
            })
            .filter(Boolean);
    }

    function createSvgPreview(title, subtitle, accentColor) {
        const svg = [
            "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='240' viewBox='0 0 400 240'>",
            "<defs><linearGradient id='g' x1='0' x2='1' y1='0' y2='1'><stop offset='0%' stop-color='",
            accentColor,
            "'/><stop offset='100%' stop-color='#eef3ff'/></linearGradient></defs>",
            "<rect width='400' height='240' rx='24' fill='url(#g)'/>",
            "<text x='200' y='112' text-anchor='middle' font-family='Segoe UI, Arial, sans-serif' font-size='32' font-weight='700' fill='#14213d'>",
            title,
            "</text>",
            "<text x='200' y='150' text-anchor='middle' font-family='Segoe UI, Arial, sans-serif' font-size='16' fill='#5b6475'>",
            subtitle,
            "</text>",
            "</svg>"
        ].join("");

        return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    }

    function getAssetTypeLabel(fileType) {
        if (fileType.startsWith("image/")) {
            return "Image";
        }

        if (fileType.startsWith("video/")) {
            return "Video";
        }

        return "Miscellaneous document";
    }

    function matchesFileType(asset, fileTypeFilter) {
        return fileTypeFilter === "ALL Documents"
            || (fileTypeFilter === "Images" && asset.fileType.startsWith("image/"))
            || (fileTypeFilter === "Videos" && asset.fileType.startsWith("video/"))
            || (fileTypeFilter === "Misc. Documents" && !(asset.fileType.startsWith("image/") || asset.fileType.startsWith("video/")));
    }

    function matchesSearchTags(asset, searchTags, tagMatchMode) {
        if (!searchTags.length) {
            return true;
        }

        const normalizedAssetTags = asset.tags.map(function(tag) {
            return tag.toLowerCase();
        });

        if (tagMatchMode === "UNION") {
            return searchTags.some(function(searchTag) {
                return normalizedAssetTags.includes(searchTag.toLowerCase());
            });
        }

        return searchTags.every(function(searchTag) {
            return normalizedAssetTags.includes(searchTag.toLowerCase());
        });
    }

    function sortAssets(assets, sortBy, sortOrder) {
        const sortedAssets = assets.slice().sort(function(left, right) {
            switch (sortBy) {
                case "File Name":
                    return left.fileName.toLowerCase().localeCompare(right.fileName.toLowerCase());
                case "File Size":
                    return left.fileSize - right.fileSize;
                case "Number of Tags":
                    return left.tags.length - right.tags.length;
                case "Date Created":
                    return left.createdOn - right.createdOn;
                default:
                    return 0;
            }
        });

        if (sortOrder === "Descending") {
            sortedAssets.reverse();
        }

        return sortedAssets;
    }

    function buildToolbarMetrics(visibleAssets) {
        const totals = visibleAssets.reduce(function(summary, asset) {
            summary.tagCount += asset.tags.length;
            summary.storageUsed += asset.fileSize;
            return summary;
        }, { tagCount: 0, storageUsed: 0 });

        return {
            averageTags: visibleAssets.length ? Math.round((totals.tagCount / visibleAssets.length) * 100) / 100 : 0,
            visibleAssets: visibleAssets.length,
            storageUsed: formatStorage(totals.storageUsed)
        };
    }

    function buildAnalyticsTotals() {
        return state.assets.reduce(function(totals, asset) {
            if (asset.fileType.startsWith("image/")) {
                totals.counts[0] += 1;
                totals.storage[0] += asset.fileSize;
            } else if (asset.fileType.startsWith("video/")) {
                totals.counts[1] += 1;
                totals.storage[1] += asset.fileSize;
            } else {
                totals.counts[2] += 1;
                totals.storage[2] += asset.fileSize;
            }

            return totals;
        }, { counts: [0, 0, 0], storage: [0, 0, 0] });
    }

    function renderTagList(container, tags, onDelete) {
        container.innerHTML = "";

        tags.forEach(function(tagValue) {
            const tag = document.createElement("div");
            tag.className = "tag";
            tag.textContent = tagValue;

            const deleteButton = document.createElement("span");
            deleteButton.className = "delete";
            deleteButton.textContent = "x";
            deleteButton.addEventListener("click", function(event) {
                event.stopPropagation();
                onDelete(tagValue);
            });

            tag.appendChild(deleteButton);
            container.appendChild(tag);
        });
    }

    function createMetric(label, value) {
        const metric = document.createElement("div");
        metric.className = "itemTextArea";

        const metricLabel = document.createElement("span");
        metricLabel.className = "createText";
        metricLabel.textContent = label;
        metric.appendChild(metricLabel);

        const metricValue = document.createElement("span");
        metricValue.textContent = value;
        metric.appendChild(metricValue);

        return metric;
    }

    function showStatus(message, tone) {
        dom.statusMessage.textContent = message;
        dom.statusMessage.className = "status-message status-" + tone;
    }

    function setActiveView(activeViewId) {
        Object.keys(dom.views).forEach(function(viewId) {
            const isActive = viewId === activeViewId;
            dom.views[viewId].hidden = !isActive;
            dom.views[viewId].style.display = isActive ? "flex" : "none";
        });

        dom.navLinks.forEach(function(link) {
            link.classList.toggle("is-active", link.dataset.viewTarget === activeViewId);
            if (link.getAttribute("role") === "tab") {
                link.setAttribute("aria-selected", link.dataset.viewTarget === activeViewId ? "true" : "false");
            }
        });

        closeNav();
    }

    function openNav() {
        dom.sideNav.classList.add("is-open");
        dom.menuToggle.setAttribute("aria-expanded", "true");
    }

    function closeNav() {
        dom.sideNav.classList.remove("is-open");
        dom.menuToggle.setAttribute("aria-expanded", "false");
    }

    function renderSearchTags() {
        renderTagList(dom.searchTagList, state.searchTags, function(tagValue) {
            state.searchTags = state.searchTags.filter(function(existingTag) {
                return existingTag.toLowerCase() !== tagValue.toLowerCase();
            });
            renderSearchTags();
            refreshAssetGrid();
        });
    }

    function renderCreateTags() {
        renderTagList(dom.createTagList, state.createTags, function(tagValue) {
            state.createTags = state.createTags.filter(function(existingTag) {
                return existingTag.toLowerCase() !== tagValue.toLowerCase();
            });
            renderCreateTags();
        });
    }

    function renderPreviewPlaceholder(message) {
        dom.previewPanel.textContent = message;
    }

    function renderFilePreview(file, imageSource) {
        dom.previewPanel.innerHTML = "";

        const previewMeta = document.createElement("div");
        previewMeta.className = "preview-meta";

        const previewImage = document.createElement("img");
        previewImage.src = imageSource;
        previewImage.alt = file.name + " preview";
        previewMeta.appendChild(previewImage);

        const previewCopy = document.createElement("div");
        previewCopy.className = "preview-copy";

        const previewTitle = document.createElement("strong");
        previewTitle.textContent = file.name;
        previewCopy.appendChild(previewTitle);

        const previewDetails = document.createElement("span");
        previewDetails.textContent = formatStorage(file.size);
        previewCopy.appendChild(previewDetails);

        previewMeta.appendChild(previewCopy);
        dom.previewPanel.appendChild(previewMeta);
    }

    function clearUploadForm() {
        dom.fileInput.value = "";
        dom.fileDescInput.value = "";
    }

    function clearQuickCreateInput() {
        dom.quickCreateInput.value = "";
    }

    function clearSearchTagInput() {
        dom.tagSearchInput.value = "";
    }

    function clearCreateTagInput() {
        dom.tagInput.value = "";
    }

    function openAssetEditor(asset) {
        // The modal preview stays image-based so local file usage never trips canvas CORS restrictions.
        dom.assetModalId.textContent = asset.id;
        dom.assetModalFileName.textContent = asset.fileName;
        dom.assetModalFileDesc.value = asset.fileDesc;
        dom.assetModalTags.value = listToString(asset.tags);
        document.getElementById("modalImg").src = asset.previewSource;
        document.getElementById("modalImg").alt = asset.fileName + " preview";
        dom.assetModal.style.display = "block";
    }

    function closeAssetEditor() {
        dom.assetModal.style.display = "none";
    }

    function addUniqueTags(asset, newTags) {
        newTags.forEach(function(tagValue) {
            if (!asset.tags.some(function(existingTag) {
                return existingTag.toLowerCase() === tagValue.toLowerCase();
            })) {
                asset.tags.push(tagValue);
            }
        });
    }

    function autoTag(asset) {
        if (asset.fileName === "Projector_1.png") {
            addUniqueTags(asset, ["Projector", "Camera", "Epson", "Black"]);
        }

        if (asset.fileName === "Projector_2.jpg") {
            addUniqueTags(asset, ["Projector", "Movie Projector", "High Definition", "DVD", "White"]);
        }

        if (asset.fileName === "Lens.png") {
            addUniqueTags(asset, ["Projector Lens", "Short throw"]);
        }

        if (asset.fileType.startsWith("video/")) {
            addUniqueTags(asset, ["Speed Highway", "Speed", "Moveable boxes", "80", "Coffee", "Blast Off!", "Ring", "Boost", "Enter", "Chaospace", "Tikal", "Radio", "Exit"]);
        }

        if (asset.fileName.includes("CS490")) {
            addUniqueTags(asset, ["CS490", "Design Document", "Digital Asset Management", "AI", "Source of Truth", "Database"]);
        }

        if (asset.fileName.includes("Social_Media")) {
            addUniqueTags(asset, ["Social Media", "Marketing Plan", "Instagram", "Facebook", "Strategy"]);
        }

        if (asset.fileName.includes("Group_Collab")) {
            addUniqueTags(asset, ["CampusCollab", "Ice-breaker", "Events"]);
        }
    }

    function createFallbackPreviewSource(file) {
        const subtitle = formatStorage(file.size);
        return createSvgPreview(getAssetTypeLabel(file.type), subtitle, "#98abee");
    }

    function createQuickCreatePreviewSource(prompt) {
        const normalizedPrompt = prompt.trim().toLowerCase();

        if (normalizedPrompt.includes("doge")) {
            return createSvgPreview("Doge", "Sample meme asset", "#ffcf66");
        }

        if (normalizedPrompt.includes("megamind") && normalizedPrompt.includes("doom")) {
            return createSvgPreview("Megamind 2", "Doom Syndicate", "#7c4dff");
        }

        if (normalizedPrompt.includes("megamind")) {
            return createSvgPreview("Megamind", "Quick create sample", "#3657ff");
        }

        return null;
    }

    function readFileAsDataUrl(file) {
        return new Promise(function(resolve, reject) {
            const reader = new FileReader();
            reader.addEventListener("load", function(event) {
                resolve(event.target.result);
            });
            reader.addEventListener("error", reject);
            reader.readAsDataURL(file);
        });
    }

    async function getPreviewSourceForUpload(file) {
        if (file.type.startsWith("image/")) {
            return readFileAsDataUrl(file);
        }

        if (file.type.startsWith("video/")) {
            return sonicThumbnail;
        }

        if (file.name.includes("Social_Media")) {
            return CS490;
        }

        if (file.name.includes("Group_Collab")) {
            return CS449;
        }

        return createFallbackPreviewSource(file);
    }

    async function handleFileSelection() {
        const file = dom.fileInput.files[0];

        if (!file) {
            renderPreviewPlaceholder("Select a file to preview it before uploading.");
            return;
        }

        const previewSource = await getPreviewSourceForUpload(file);
        renderFilePreview(file, previewSource);
    }

    function addUploadedAsset(file, previewSource) {
        const asset = {
            id: state.nextAssetId++,
            fileName: file.name,
            previewSource: previewSource,
            fileSize: file.size,
            fileDesc: dom.fileDescInput.value.trim(),
            tags: state.createTags.slice(),
            createdOn: new Date(),
            fileType: file.type || "application/octet-stream"
        };

        if (dom.autoTagInput.checked) {
            autoTag(asset);
        }

        state.assets.push(asset);
        return asset;
    }

    async function handleUpload() {
        const file = dom.fileInput.files[0];

        if (!file) {
            showStatus("Choose a file before uploading.", "error");
            return;
        }

        const previewSource = await getPreviewSourceForUpload(file);
        const asset = addUploadedAsset(file, previewSource);
        state.createTags = [];
        clearCreateTagInput();
        clearUploadForm();
        renderCreateTags();
        renderPreviewPlaceholder("Select another file to preview it before uploading.");
        refreshAssetGrid();
        showStatus("Uploaded " + asset.fileName + " to the DAM.", "success");
    }

    function createQuickCreateAsset(prompt) {
        const previewSource = createQuickCreatePreviewSource(prompt);

        if (!previewSource) {
            return null;
        }

        const normalizedPrompt = prompt.trim().toLowerCase();
        let fileName = "sample.png";
        let fileDesc = "A quick create sample asset.";
        let tags = ["Sample"];

        if (normalizedPrompt.includes("doge")) {
            fileName = "doge.png";
            fileDesc = "A sample meme image for testing DAM flows.";
            tags = ["Doge", "Dog", "Funny", "Meme"];
        } else if (normalizedPrompt.includes("megamind") && normalizedPrompt.includes("doom")) {
            fileName = "Megamind_2.png";
            fileDesc = "A themed sample asset generated from a quick create prompt.";
            tags = ["Megamind 2", "Doom Syndicate", "Sequel"];
        } else if (normalizedPrompt.includes("megamind")) {
            fileName = "Megamind.png";
            fileDesc = "A sample still image for experimenting with metadata.";
            tags = ["Megamind", "Peak", "Underrated"];
        }

        const asset = {
            id: state.nextAssetId++,
            fileName: fileName,
            previewSource: previewSource,
            fileSize: 0,
            fileDesc: fileDesc,
            tags: tags,
            createdOn: new Date(),
            fileType: "image/png"
        };

        state.assets.push(asset);
        return asset;
    }

    function handleQuickCreate() {
        const prompt = dom.quickCreateInput.value;
        const asset = createQuickCreateAsset(prompt);

        if (!asset) {
            showStatus("No sample matches that prompt yet. Try doge, megamind, or megamind doom.", "error");
            return;
        }

        clearQuickCreateInput();
        refreshAssetGrid();
        showStatus("Generated sample asset " + asset.fileName + ".", "success");
    }

    function handleSearchTagSubmit() {
        const value = normalizeTag(dom.tagSearchInput.value);

        if (!value || hasTag(state.searchTags, value)) {
            clearSearchTagInput();
            return;
        }

        state.searchTags.push(value);
        clearSearchTagInput();
        renderSearchTags();
        refreshAssetGrid();
    }

    function handleCreateTagSubmit() {
        const value = normalizeTag(dom.tagInput.value);

        if (!value || hasTag(state.createTags, value)) {
            clearCreateTagInput();
            return;
        }

        state.createTags.push(value);
        clearCreateTagInput();
        renderCreateTags();
    }

    function handleSaveAssetEdits() {
        const assetId = Number(dom.assetModalId.textContent);
        const asset = state.assets.find(function(item) {
            return item.id === assetId;
        });

        if (!asset) {
            return;
        }

        asset.fileDesc = dom.assetModalFileDesc.value.trim();
        asset.tags = splitTags(dom.assetModalTags.value);
        closeAssetEditor();
        refreshAssetGrid();
        showStatus("Updated " + asset.fileName + ".", "success");
    }

    function handleDeleteAsset(assetId) {
        const assetIndex = state.assets.findIndex(function(item) {
            return item.id === assetId;
        });

        if (assetIndex === -1) {
            return;
        }

        const removedAsset = state.assets.splice(assetIndex, 1)[0];
        refreshAssetGrid();
        showStatus("Removed " + removedAsset.fileName + " from the library.", "info");
    }

    function handleEditAsset(assetId) {
        const asset = state.assets.find(function(item) {
            return item.id === assetId;
        });

        if (!asset) {
            return;
        }

        openAssetEditor(asset);
    }

    function refreshAnalytics() {
        const totals = buildAnalyticsTotals();
        charts.count.data.datasets[0].data = totals.counts;
        charts.storage.data.datasets[0].data = totals.storage;
        charts.count.update();
        charts.storage.update();
    }

    function buildPieOptions(titleText) {
        return {
            responsive: true,
            maintainAspectRatio: false,
            title: {
                display: true,
                text: titleText,
                fontSize: 18,
                fontColor: "#14213d"
            },
            legend: {
                position: "bottom"
            },
            tooltips: {
                callbacks: {
                    label: function(tooltipItem, chartData) {
                        const dataset = chartData.datasets[tooltipItem.datasetIndex];
                        const total = dataset.data.reduce(function(previousValue, currentValue) {
                            return previousValue + currentValue;
                        }, 0);
                        const currentValue = dataset.data[tooltipItem.index];

                        if (total === 0) {
                            return "0%";
                        }

                        return Math.round((currentValue / total) * 100) + "%";
                    }
                }
            }
        };
    }

    function initializeAnalytics() {
        charts.count = new Chart(dom.chartCount.getContext("2d"), {
            type: "pie",
            data: {
                labels: ["Images", "Videos", "Misc"],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: ["#3657ff", "#7c4dff", "#ff8a3d"],
                    hoverBackgroundColor: ["#3657ff", "#7c4dff", "#ff8a3d"]
                }]
            },
            options: buildPieOptions("Total count by asset type")
        });

        charts.storage = new Chart(dom.chartStorage.getContext("2d"), {
            type: "pie",
            data: {
                labels: ["Images", "Videos", "Misc"],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: ["#3657ff", "#7c4dff", "#ff8a3d"],
                    hoverBackgroundColor: ["#3657ff", "#7c4dff", "#ff8a3d"]
                }]
            },
            options: buildPieOptions("Total storage used by asset type")
        });

        refreshAnalytics();
    }

    function renderTasks() {
        dom.taskList.innerHTML = "";

        if (!workflowState.tasks.length) {
            const emptyState = document.createElement("li");
            emptyState.className = "workflow-empty";
            emptyState.textContent = "No workflow tasks yet. Add a task to start organizing content work.";
            dom.taskList.appendChild(emptyState);
            return;
        }

        workflowState.tasks.forEach(function(task) {
            const taskItem = document.createElement("li");
            taskItem.className = "workflow-task";

            const header = document.createElement("div");
            header.className = "workflow-task-header";

            const textWrap = document.createElement("div");
            const title = document.createElement("h3");
            title.className = "workflow-task-title";
            title.textContent = task.text;
            const meta = document.createElement("p");
            meta.className = "workflow-task-meta";
            meta.textContent = task.subtasks.length === 1 ? "1 subtask" : task.subtasks.length + " subtasks";
            textWrap.appendChild(title);
            textWrap.appendChild(meta);

            const actions = document.createElement("div");
            actions.className = "workflow-actions";

            const manageButton = document.createElement("button");
            manageButton.type = "button";
            manageButton.textContent = "Manage Subtasks";
            manageButton.addEventListener("click", function() {
                openTaskModal(task.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "secondary-action";
            deleteButton.textContent = "Delete Task";
            deleteButton.addEventListener("click", function() {
                deleteTask(task.id);
            });

            actions.appendChild(manageButton);
            actions.appendChild(deleteButton);
            header.appendChild(textWrap);
            header.appendChild(actions);
            taskItem.appendChild(header);

            if (task.subtasks.length) {
                const previewList = document.createElement("div");
                previewList.className = "workflow-subtask-preview";

                task.subtasks.slice(0, 4).forEach(function(subtask) {
                    const pill = document.createElement("span");
                    pill.className = "workflow-subtask-pill";
                    pill.textContent = subtask.text;
                    previewList.appendChild(pill);
                });

                taskItem.appendChild(previewList);
            }

            dom.taskList.appendChild(taskItem);
        });
    }

    function renderSubtasks(task) {
        dom.subtaskList.innerHTML = "";

        if (!task.subtasks.length) {
            const emptyState = document.createElement("li");
            emptyState.className = "workflow-empty";
            emptyState.textContent = "No subtasks yet. Add one to break this task into actionable steps.";
            dom.subtaskList.appendChild(emptyState);
            return;
        }

        task.subtasks.forEach(function(subtask) {
            const row = document.createElement("li");
            row.className = "workflow-subtask-row";

            const text = document.createElement("p");
            text.textContent = subtask.text;

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "secondary-action";
            deleteButton.textContent = "Remove";
            deleteButton.addEventListener("click", function() {
                deleteSubtask(subtask.id);
            });

            row.appendChild(text);
            row.appendChild(deleteButton);
            dom.subtaskList.appendChild(row);
        });
    }

    function openTaskModal(taskId) {
        const task = workflowState.tasks.find(function(item) {
            return item.id === taskId;
        });

        if (!task) {
            return;
        }

        workflowState.activeTaskId = taskId;
        dom.workflowModal.dataset.taskId = String(taskId);
        renderSubtasks(task);
        dom.workflowModal.style.display = "block";
        dom.subtaskInput.focus();
    }

    function closeTaskModal() {
        workflowState.activeTaskId = null;
        dom.workflowModal.dataset.taskId = "";
        dom.workflowModal.style.display = "none";
        dom.subtaskInput.value = "";
    }

    function addTask() {
        const taskText = dom.taskInput.value.trim();

        if (!taskText) {
            return;
        }

        // New tasks appear first so the most recent work stays closest to the input.
        workflowState.tasks.unshift({
            id: Date.now(),
            text: taskText,
            subtasks: []
        });

        dom.taskInput.value = "";
        renderTasks();
    }

    function addSubtask() {
        const subtaskText = dom.subtaskInput.value.trim();

        if (!subtaskText || workflowState.activeTaskId === null) {
            return;
        }

        const task = workflowState.tasks.find(function(item) {
            return item.id === workflowState.activeTaskId;
        });

        if (!task) {
            return;
        }

        task.subtasks.push({
            id: Date.now(),
            text: subtaskText,
            assets: []
        });

        dom.subtaskInput.value = "";
        renderSubtasks(task);
        renderTasks();
        dom.subtaskInput.focus();
    }

    function deleteTask(taskId) {
        workflowState.tasks = workflowState.tasks.filter(function(task) {
            return task.id !== taskId;
        });

        if (workflowState.activeTaskId === taskId) {
            closeTaskModal();
        }

        renderTasks();
    }

    function deleteSubtask(subtaskId) {
        const task = workflowState.tasks.find(function(item) {
            return item.id === workflowState.activeTaskId;
        });

        if (!task) {
            return;
        }

        task.subtasks = task.subtasks.filter(function(subtask) {
            return subtask.id !== subtaskId;
        });

        renderSubtasks(task);
        renderTasks();
    }

    function refreshAssetGrid() {
        const sortBy = document.getElementById("Sort").value;
        const sortOrder = document.getElementById("Order").value;
        const fileTypeFilter = document.getElementById("Filter").value;
        const tagMatchMode = document.getElementById("tagOptions").value;

        const visibleAssets = sortAssets(
            state.assets.filter(function(asset) {
                return matchesFileType(asset, fileTypeFilter)
                    && matchesSearchTags(asset, state.searchTags, tagMatchMode);
            }),
            sortBy,
            sortOrder
        );

        dom.assetGrid.innerHTML = "";

        if (!visibleAssets.length) {
            const emptyState = document.createElement("div");
            emptyState.className = "empty-state";
            emptyState.innerHTML = "<h3>No assets match the current view.</h3><p>Adjust your filters, add a new upload, or use quick create to seed the library.</p>";
            dom.assetGrid.appendChild(emptyState);
        } else {
            visibleAssets.forEach(function(asset) {
                const card = document.createElement("article");
                card.className = "item asset-card";

                const header = document.createElement("div");
                header.className = "asset-card-header";

                const titleWrap = document.createElement("div");
                const title = document.createElement("h3");
                title.textContent = asset.fileName;
                const assetType = document.createElement("p");
                assetType.className = "asset-type";
                assetType.textContent = getAssetTypeLabel(asset.fileType);
                titleWrap.appendChild(title);
                titleWrap.appendChild(assetType);

                const preview = document.createElement("img");
                preview.className = "asset-thumbnail";
                preview.src = asset.previewSource;
                preview.alt = asset.fileName + " preview";

                header.appendChild(titleWrap);
                card.appendChild(header);
                card.appendChild(preview);

                const metadata = document.createElement("div");
                metadata.className = "asset-meta";
                metadata.appendChild(createMetric("File Size", formatStorage(asset.fileSize)));
                metadata.appendChild(createMetric("Date Created", asset.createdOn.toLocaleString()));
                card.appendChild(metadata);

                const description = document.createElement("p");
                description.className = "asset-description";
                description.textContent = asset.fileDesc || "No description provided yet.";
                card.appendChild(description);

                const tags = document.createElement("div");
                tags.className = "asset-tags";

                (asset.tags.length ? asset.tags : ["No tags"]).forEach(function(tagValue) {
                    const tag = document.createElement("span");
                    tag.className = "asset-pill";
                    tag.textContent = tagValue;
                    tags.appendChild(tag);
                });

                card.appendChild(tags);

                const actions = document.createElement("div");
                actions.className = "asset-actions";

                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.textContent = "Edit Asset";
                editButton.addEventListener("click", function() {
                    openAssetEditor(asset);
                });

                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "secondary-action";
                deleteButton.textContent = "Delete Asset";
                deleteButton.addEventListener("click", function() {
                    handleDeleteAsset(asset.id);
                });

                actions.appendChild(editButton);
                actions.appendChild(deleteButton);
                card.appendChild(actions);
                dom.assetGrid.appendChild(card);
            });
        }

        const metrics = buildToolbarMetrics(visibleAssets);
        dom.averageMetric.textContent = metrics.averageTags;
        dom.assetCountMetric.textContent = metrics.visibleAssets;
        dom.storageMetric.textContent = metrics.storageUsed;
        refreshAnalytics();
    }

    function onFilterChange() {
        refreshAssetGrid();
    }

    function initializeNavigation() {
        dom.menuToggle.addEventListener("click", openNav);
        dom.sideNavCloseButton.addEventListener("click", closeNav);

        dom.navLinks.forEach(function(link) {
            link.addEventListener("click", function(event) {
                event.preventDefault();
                setActiveView(link.dataset.viewTarget);
            });
        });

        document.addEventListener("click", function(event) {
            if (!dom.sideNav.classList.contains("is-open")) {
                return;
            }

            const clickedInsideNav = dom.sideNav.contains(event.target);
            const clickedMenuButton = dom.menuToggle.contains(event.target);

            if (!clickedInsideNav && !clickedMenuButton) {
                closeNav();
            }
        });

        document.addEventListener("keydown", function(event) {
            if (event.key === "Escape") {
                closeNav();
                closeAssetEditor();
                closeTaskModal();
            }
        });
    }

    function initializeAssetEvents() {
        document.getElementById("Sort").addEventListener("change", onFilterChange);
        document.getElementById("Order").addEventListener("change", onFilterChange);
        document.getElementById("Filter").addEventListener("change", onFilterChange);
        document.getElementById("tagOptions").addEventListener("change", onFilterChange);

        dom.tagSearchInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                handleSearchTagSubmit();
            }
        });

        dom.tagInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                handleCreateTagSubmit();
            }
        });

        dom.fileInput.addEventListener("change", function() {
            handleFileSelection();
        });

        dom.uploadButton.addEventListener("click", function() {
            handleUpload();
        });

        dom.quickCreateInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                handleQuickCreate();
            }
        });

        dom.quickCreateButton.addEventListener("click", function() {
            handleQuickCreate();
        });

        dom.assetModalCloseButton.addEventListener("click", closeAssetEditor);
        dom.assetModal.addEventListener("click", function(event) {
            if (event.target === dom.assetModal) {
                closeAssetEditor();
            }
        });

        dom.assetModalSaveButton.addEventListener("click", handleSaveAssetEdits);
    }

    function initializeWorkflowEvents() {
        dom.addTaskButton.addEventListener("click", addTask);
        dom.taskInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                addTask();
            }
        });

        dom.addSubtaskButton.addEventListener("click", addSubtask);
        dom.subtaskInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                addSubtask();
            }
        });

        dom.workflowModalCloseButton.addEventListener("click", closeTaskModal);
        dom.workflowModal.addEventListener("click", function(event) {
            if (event.target === dom.workflowModal) {
                closeTaskModal();
            }
        });
    }

    function initializeCharts() {
        charts.count = new Chart(dom.chartCount.getContext("2d"), {
            type: "pie",
            data: {
                labels: ["Images", "Videos", "Misc"],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: ["#3657ff", "#7c4dff", "#ff8a3d"],
                    hoverBackgroundColor: ["#3657ff", "#7c4dff", "#ff8a3d"]
                }]
            },
            options: buildPieOptions("Total count by asset type")
        });

        charts.storage = new Chart(dom.chartStorage.getContext("2d"), {
            type: "pie",
            data: {
                labels: ["Images", "Videos", "Misc"],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: ["#3657ff", "#7c4dff", "#ff8a3d"],
                    hoverBackgroundColor: ["#3657ff", "#7c4dff", "#ff8a3d"]
                }]
            },
            options: buildPieOptions("Total storage used by asset type")
        });

        refreshAnalytics();
    }

    function initialize() {
        initializeNavigation();
        initializeAssetEvents();
        initializeWorkflowEvents();
        initializeCharts();
        renderSearchTags();
        renderCreateTags();
        renderPreviewPlaceholder("Select a file to preview it before uploading.");
        renderTasks();
        setActiveView("DAM");

        // Expose compatibility helpers for any older inline wiring still in the repo.
        window.DAM = function() { setActiveView("DAM"); };
        window.contentWorkFlow = function() { setActiveView("contentWorkflow"); };
        window.analyticsPage = function() { setActiveView("analyticsPage"); };
        window.openNav = openNav;
        window.closeNav = closeNav;
        window.addTask = addTask;
        window.addSubtask = addSubtask;
        window.closeModal = closeTaskModal;
    }

    initialize();
})();

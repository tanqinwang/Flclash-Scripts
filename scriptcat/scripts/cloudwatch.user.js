// ==UserScript==
// @name         CloudWatch Query Favorites
// @namespace    local.aws.cloudwatch
// @version      1.1.0
// @description  CloudWatch 自定义查询收藏，支持拖动和位置记忆
// @match        https://*.console.aws.amazon.com/cloudwatch/*
// @match        https://console.aws.amazon.com/cloudwatch/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_setClipboard
// @grant        GM_addStyle
// @downloadURL  https://raw.githubusercontent.com/tanqinwang/Flclash-Scripts/main/scriptcat/scripts/cloudwatch.user.js
// @updateURL    https://raw.githubusercontent.com/tanqinwang/Flclash-Scripts/main/scriptcat/scripts/cloudwatch.user.js
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
    "use strict";

    const CONFIG = {
        width: 180,
        maxHeight: 240,
        storageKey: "queries",
        positionKey: "panelPosition",
        collapsedKey: "collapsed"
    };

    let queries = GM_getValue(CONFIG.storageKey, []);

    // ==============================
    // 基础工具
    // ==============================

    function el(tag, text, onclick) {
        const node = document.createElement(tag);

        if (text) node.textContent = text;
        if (onclick) node.onclick = onclick;
        if (tag === "button") node.type = "button";

        return node;
    }

    function save() {
        GM_setValue(CONFIG.storageKey, queries);
        render();
    }

    // ==============================
    // 新增 / 编辑查询
    // ==============================

    function edit(index = -1) {
        const query = queries[index] || {
            name: "",
            content: ""
        };

        const dialog = el("dialog");
        dialog.className = "cw-query-dialog";

        const name = el("input");
        name.placeholder = "查询名称";
        name.value = query.name;

        const content = el("textarea");
        content.placeholder = "输入 CloudWatch 查询语句";
        content.value = query.content;
        content.spellcheck = false;

        function submit() {
            if (!name.value.trim()) {
                name.focus();
                return;
            }

            if (!content.value.trim()) {
                content.focus();
                return;
            }

            const item = {
                name: name.value.trim(),
                content: content.value.trim()
            };

            if (index === -1) {
                queries.push(item);
            } else {
                queries[index] = item;
            }

            save();
            dialog.close();
        }

        const actions = el("div");
        actions.className = "cw-query-actions";

        actions.append(
            el("button", "取消", () => dialog.close()),
            el("button", "保存", submit)
        );

        dialog.append(
            el("h3", index === -1 ? "新增查询" : "编辑查询"),
            name,
            content,
            actions
        );

        // Cmd/Ctrl + Enter 快捷保存
        dialog.addEventListener("keydown", event => {
            if (
                (event.metaKey || event.ctrlKey) &&
                event.key === "Enter"
            ) {
                event.preventDefault();
                submit();
            }
        });

        dialog.onclose = () => dialog.remove();

        document.body.append(dialog);

        dialog.showModal();
        name.focus();
    }

    // ==============================
    // 创建面板
    // ==============================

    const panel = el("div");
    panel.id = "cw-query-panel";

    const header = el("div");
    header.className = "cw-query-header";

    const title = el("span", "★ Queries");
    title.title = "点击折叠，按住拖动";

    const addButton = el("button", "+", () => edit());
    addButton.title = "新增查询";

    const list = el("div");
    list.className = "cw-query-list";
    list.hidden = GM_getValue(CONFIG.collapsedKey, false);

    header.append(title, addButton);
    panel.append(header, list);

    document.body.append(panel);

    // ==============================
    // 面板位置
    // ==============================

    function setPosition(left, top) {
        left = Math.max(
            0,
            Math.min(left, window.innerWidth - panel.offsetWidth)
        );

        top = Math.max(
            0,
            Math.min(top, window.innerHeight - panel.offsetHeight)
        );

        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
        panel.style.right = "auto";
        panel.style.bottom = "auto";
    }

    function clampPosition() {
        const rect = panel.getBoundingClientRect();

        setPosition(rect.left, rect.top);
    }

    function savePosition() {
        const rect = panel.getBoundingClientRect();

        GM_setValue(CONFIG.positionKey, {
            left: rect.left,
            top: rect.top
        });
    }

    function restorePosition() {
        const position = GM_getValue(CONFIG.positionKey, null);

        if (
            position &&
            Number.isFinite(position.left) &&
            Number.isFinite(position.top)
        ) {
            setPosition(position.left, position.top);
        }
    }

    // ==============================
    // 折叠 / 展开
    // ==============================

    function togglePanel() {
        list.hidden = !list.hidden;

        GM_setValue(CONFIG.collapsedKey, list.hidden);

        clampPosition();
        savePosition();
    }

    // ==============================
    // 拖动功能
    // ==============================

    function enableDrag(handle) {
        let dragging = false;
        let moved = false;

        let startX = 0;
        let startY = 0;
        let startLeft = 0;
        let startTop = 0;

        handle.addEventListener("pointerdown", event => {
            if (event.button !== 0) return;

            const rect = panel.getBoundingClientRect();

            dragging = true;
            moved = false;

            startX = event.clientX;
            startY = event.clientY;
            startLeft = rect.left;
            startTop = rect.top;

            handle.setPointerCapture(event.pointerId);

            event.preventDefault();
        });

        handle.addEventListener("pointermove", event => {
            if (!dragging) return;

            const dx = event.clientX - startX;
            const dy = event.clientY - startY;

            // 避免轻微移动被识别为拖动
            if (!moved && Math.hypot(dx, dy) < 4) {
                return;
            }

            moved = true;

            setPosition(
                startLeft + dx,
                startTop + dy
            );
        });

        handle.addEventListener("pointerup", event => {
            if (!dragging) return;

            dragging = false;

            if (handle.hasPointerCapture(event.pointerId)) {
                handle.releasePointerCapture(event.pointerId);
            }

            if (moved) {
                savePosition();
            } else {
                togglePanel();
            }
        });

        handle.addEventListener("pointercancel", () => {
            if (dragging && moved) {
                savePosition();
            }

            dragging = false;
        });

        window.addEventListener("resize", () => {
            clampPosition();
        });
    }

    // ==============================
    // 渲染查询列表
    // ==============================

    function render() {
        list.replaceChildren();

        if (!queries.length) {
            const empty = el("small", "暂无收藏，点击 + 添加");

            empty.className = "cw-query-empty";

            list.append(empty);
            clampPosition();

            return;
        }

        queries.forEach((query, index) => {
            const row = el("div");
            row.className = "cw-query-row";

            // 复制查询
            const copyButton = el("button", query.name, () => {
                GM_setClipboard(query.content);

                copyButton.textContent = "✓ Copied";
                copyButton.classList.add("copied");

                clearTimeout(copyButton.timer);

                copyButton.timer = setTimeout(() => {
                    copyButton.textContent = query.name;
                    copyButton.classList.remove("copied");
                }, 800);
            });

            copyButton.className = "cw-query-copy";
            copyButton.title = query.content;

            // 编辑查询
            const editButton = el("button", "✎", () => {
                edit(index);
            });

            editButton.className = "cw-query-icon";
            editButton.title = "编辑查询";

            // 删除查询
            const deleteButton = el("button", "×", () => {
                if (!confirm(`删除「${query.name}」？`)) {
                    return;
                }

                queries.splice(index, 1);
                save();
            });

            deleteButton.className = "cw-query-icon cw-query-delete";
            deleteButton.title = "删除查询";

            row.append(
                copyButton,
                editButton,
                deleteButton
            );

            list.append(row);
        });

        clampPosition();
    }

    // ==============================
    // CSS 样式
    // ==============================

    GM_addStyle(`
        #cw-query-panel {
            position: fixed;
            right: 12px;
            bottom: 16px;
            width: ${CONFIG.width}px;
            max-width: 100vw;
            box-sizing: border-box;
            z-index: 999999;
            background: #161d26;
            color: #eee;
            border: 1px solid #414d5c;
            border-radius: 6px;
            box-shadow: 0 2px 8px #0003;
            font: 11px system-ui, sans-serif;
            overflow: hidden;
        }

        #cw-query-panel .cw-query-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 4px;
            padding: 4px 6px;
            background: #232f3e;
            color: #ff9900;
            font-weight: 600;
        }

        #cw-query-panel .cw-query-header span {
            flex: 1;
            padding: 2px;
            cursor: grab;
            touch-action: none;
            user-select: none;
        }

        #cw-query-panel .cw-query-header span:active {
            cursor: grabbing;
        }

        #cw-query-panel .cw-query-list {
            padding: 4px;
            max-height: min(${CONFIG.maxHeight}px, 45vh);
            overflow-y: auto;
            scrollbar-width: thin;
        }

        #cw-query-panel .cw-query-list[hidden] {
            display: none;
        }

        #cw-query-panel .cw-query-row {
            display: flex;
            gap: 3px;
            margin-bottom: 3px;
        }

        #cw-query-panel .cw-query-row:last-child {
            margin-bottom: 0;
        }

        #cw-query-panel button,
        .cw-query-dialog button {
            box-sizing: border-box;
            padding: 2px 5px;
            min-height: 22px;
            border: 1px solid #414d5c;
            border-radius: 3px;
            background: #232f3e;
            color: #eee;
            cursor: pointer;
            font: 11px system-ui, sans-serif;
            line-height: 16px;
        }

        #cw-query-panel button:hover,
        .cw-query-dialog button:hover {
            color: #ff9900;
            border-color: #ff9900;
        }

        #cw-query-panel .cw-query-copy {
            flex: 1;
            min-width: 0;
            padding-left: 6px;
            text-align: left;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        #cw-query-panel .cw-query-copy.copied {
            color: #4ade80;
            border-color: #4ade80;
        }

        #cw-query-panel .cw-query-icon {
            flex-shrink: 0;
            width: 22px;
            padding: 0;
            text-align: center;
        }

        #cw-query-panel .cw-query-delete:hover {
            color: #ff6666;
            border-color: #ff6666;
        }

        #cw-query-panel .cw-query-empty {
            display: block;
            padding: 5px;
            color: #9ba7b6;
            font-size: 10px;
            text-align: center;
        }

        /* 编辑窗口 */

        .cw-query-dialog {
            position: fixed;
            inset: 0;
            margin: auto;
            width: min(480px, 85vw);
            max-height: 85vh;
            box-sizing: border-box;
            padding: 12px;
            border: 1px solid #414d5c;
            border-radius: 8px;
            background: #161d26;
            color: #eee;
            font: 12px system-ui, sans-serif;
        }

        .cw-query-dialog::backdrop {
            background: #0008;
        }

        .cw-query-dialog h3 {
            margin: 0 0 8px;
            font-size: 14px;
            font-weight: 600;
        }

        .cw-query-dialog input,
        .cw-query-dialog textarea {
            display: block;
            box-sizing: border-box;
            width: 100%;
            padding: 8px;
            margin: 8px 0;
            border: 1px solid #414d5c;
            border-radius: 4px;
            background: #0d1117;
            color: #eee;
            outline: none;
        }

        .cw-query-dialog input:focus,
        .cw-query-dialog textarea:focus {
            border-color: #ff9900;
        }

        .cw-query-dialog textarea {
            height: 200px;
            min-height: 100px;
            resize: vertical;
            font: 12px monospace;
            line-height: 1.5;
        }

        .cw-query-dialog .cw-query-actions {
            display: flex;
            justify-content: flex-end;
            gap: 6px;
        }

        .cw-query-dialog .cw-query-actions button {
            padding: 4px 12px;
        }
    `);

    // ==============================
    // 初始化
    // ==============================

    render();
    restorePosition();
    enableDrag(title);
})();
<template>
  <div
    ref="balloonRef"
    class="balloon-toolbar"
    :class="{ active: showBalloon, compact: isCompact }"
    :style="balloonPosition"
    @mousedown.prevent="startDrag"
  >
    <div class="drag-handle" title="Drag to move">⋮⋮</div>

    <!-- Undo/Redo -->
    <div class="toolbar-group no-drag">
      <button
        class="toolbar-btn"
        @click="(e) => executeCommand('undo', null, e)"
        title="Undo (Ctrl+Z)"
      >
        ↶
      </button>
      <button
        class="toolbar-btn"
        @click="(e) => executeCommand('redo', null, e)"
        title="Redo (Ctrl+Y)"
      >
        ↷
      </button>
    </div>

    <div class="toolbar-separator"></div>

    <!-- Text formatting -->
    <div class="toolbar-group no-drag">
      <button
        class="toolbar-btn"
        :class="{ active: isActive('bold') }"
        @click="(e) => executeCommand('bold', null, e)"
      >
        B
      </button>
      <button
        class="toolbar-btn"
        :class="{ active: isActive('italic') }"
        @click="(e) => executeCommand('italic', null, e)"
      >
        I
      </button>
      <button
        class="toolbar-btn"
        :class="{ active: isActive('underline') }"
        @click="(e) => executeCommand('underline', null, e)"
      >
        U
      </button>
      <button
        class="toolbar-btn"
        :class="{ active: isActive('strikeThrough') }"
        @click="(e) => executeCommand('strikeThrough', null, e)"
      >
        S
      </button>
      <button
        class="toolbar-btn"
        :class="{ active: isActive('insertOrderedList') }"
        @click="(e) => executeCommand('insertOrderedList', null, e)"
        title="Ordered List"
      >
        1.
      </button>
      <button
        class="toolbar-btn"
        :class="{ active: isActive('insertUnorderedList') }"
        @click="(e) => executeCommand('insertUnorderedList', null, e)"
        title="Unordered List"
      >
        •
      </button>
    </div>

    <div class="toolbar-separator" v-if="!isCompact"></div>

    <!-- Font / Size -->
    <div class="toolbar-group no-drag" v-if="!isCompact">
      <select
        class="toolbar-select"
        :value="currentFont"
        @mousedown.stop
        @change="changeFontName"
        title="Font Family"
      >
        <option value="Arial">Arial</option>
        <option value="Times New Roman">Times New Roman</option>
        <option value="Courier New">Courier New</option>
        <option value="Verdana">Verdana</option>
        <option value="Georgia">Georgia</option>
        <!-- add more fonts as needed -->
      </select>
      <select
        class="toolbar-select size-select"
        :value="currentSize"
        @mousedown.stop
        @change="changeFontSize"
        title="Font Size"
      >
        <option value="1">XS</option>
        <option value="2">S</option>
        <option value="3">M</option>
        <option value="4">L</option>
        <option value="5">XL</option>
        <option value="6">XXL</option>
        <option value="7">XXXL</option>
      </select>
    </div>

    <div class="toolbar-separator" v-if="!isCompact"></div>

    <!-- Uppercase / Lowercase -->
    <div class="toolbar-group no-drag" v-if="!isCompact">
      <button
        class="toolbar-btn"
        @click="changeCase('uppercase')"
        title="Uppercase"
      >
        A↑
      </button>
      <button
        class="toolbar-btn"
        @click="changeCase('lowercase')"
        title="Lowercase"
      >
        a↓
      </button>
    </div>

    <div class="toolbar-separator"></div>

    <!-- Colors -->
    <div class="toolbar-group no-drag">
      <div class="color-wrapper" title="Text Color">
        <input
          type="color"
          class="color-picker"
          @change="changeTextColor"
          @mousedown.stop
          value="#000000"
        />
        <span class="color-label">A</span>
      </div>
      <div class="color-wrapper" title="Highlight">
        <input
          type="color"
          class="color-picker"
          @change="changeBackgroundColor"
          @mousedown.stop
          value="#ffff00"
        />
        <span class="color-label" style="background: currentColor">A</span>
      </div>
    </div>

    <div class="toolbar-separator"></div>

    <!-- Links -->
    <div class="toolbar-group no-drag">
      <button class="toolbar-btn" @click="insertLink" title="Insert Link">
        🔗
      </button>
      <button
        class="toolbar-btn"
        @click="(e) => executeCommand('unlink', null, e)"
        title="Remove Link"
      >
        <svg
          fill="#ff0000"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          stroke="#ff0000"
        >
          <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
          <g
            id="SVGRepo_tracerCarrier"
            stroke-linecap="round"
            stroke-linejoin="round"
          ></g>
          <g id="SVGRepo_iconCarrier">
            <path
              fill-rule="evenodd"
              d="M5.63603897,5.63603897 L11.289,11.289 L13.4213562,9.15728753 C13.8138529,8.76479084 14.4502158,8.76479084 14.8427125,9.15728753 C15.2352092,9.54978421 15.2352092,10.1861471 14.8427125,10.5786438 L12.71,12.71 L18.363961,18.363961 C18.7544853,18.7544853 18.7544853,19.3876503 18.363961,19.7781746 C17.9734367,20.1686989 17.3402718,20.1686989 16.9497475,19.7781746 L14.139,16.968 L10.5786438,20.5281374 C8.61616033,22.4906209 5.43434601,22.4906209 3.47186258,20.5281374 C1.56102344,18.6172983 1.5107382,15.5504592 3.32100685,13.5787779 L3.47186258,13.4213562 L7.032,9.861 L4.22182541,7.05025253 C3.83130112,6.65972824 3.83130112,6.02656326 4.22182541,5.63603897 C4.6123497,5.24551468 5.24551468,5.24551468 5.63603897,5.63603897 Z M8.453,11.282 L4.89321881,14.8427125 C3.71572875,16.0202025 3.71572875,17.9292911 4.89321881,19.1067812 C6.02865566,20.242218 7.84436716,20.2827693 9.02839505,19.2284351 L9.15728753,19.1067812 L12.717,15.546 L11.296,14.125 L10.5786438,14.8427125 C10.1861471,15.2352092 9.54978421,15.2352092 9.15728753,14.8427125 C8.76479084,14.4502158 8.76479084,13.8138529 9.15728753,13.4213562 L9.875,12.704 L8.453,11.282 Z M20.5281374,3.47186258 C22.4906209,5.43434601 22.4906209,8.61616033 20.5281374,10.5786438 L17.6854249,13.4213562 C17.2929283,13.8138529 16.6565654,13.8138529 16.2640687,13.4213562 C15.871572,13.0288596 15.871572,12.3924967 16.2640687,12 L19.1067812,9.15728753 C20.2842712,7.97979746 20.2842712,6.07070887 19.1067812,4.89321881 C17.9292911,3.71572875 16.0202025,3.71572875 14.8427125,4.89321881 L12,7.73593129 C11.6075033,8.12842798 10.9711404,8.12842798 10.5786438,7.73593129 C10.1861471,7.3434346 10.1861471,6.70707174 10.5786438,6.31457505 L13.4213562,3.47186258 C15.3838397,1.50937914 18.565654,1.50937914 20.5281374,3.47186258 Z M12.7071068,9.87867966 L11.2928932,11.2928932 L12.7071068,12.7071068 L14.1213203,11.2928932 L12.7071068,9.87867966 Z"
            ></path>
          </g>
        </svg>
      </button>
    </div>

    <div class="toolbar-separator"></div>

    <!-- Actions -->
    <div class="toolbar-group no-drag">
      <button
        class="toolbar-btn compact-toggle"
        @click="isCompact = !isCompact"
        :title="isCompact ? 'Show All Tools' : 'Compact Mode'"
      >
        {{ isCompact ? "⊕" : "⊖" }}
      </button>
      <button
        class="toolbar-btn close-btn"
        @click="showBalloon = false"
        title="Close (ESC)"
      >
        ✕
      </button>
    </div>

    <!-- Save -->
    <div class="toolbar-group no-drag">
      <button class="toolbar-btn" title="Save Changes">💾 Save</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, nextTick } from "vue";
const balloonRef = ref<HTMLElement | null>(null);
const showBalloon = ref(false);
const isCompact = ref(false);
const balloonPosition = reactive({
  left: "0px",
  top: "0px",
});

// Format state
const currentFormat = ref("p");
const currentFont = ref("Arial");
const currentSize = ref("3");

// Dragging state
const isDragging = ref(false);
const startPos = reactive({ x: 0, y: 0 });

// Save selection for commands like color
let savedRange: Range | null = null;

const isEditable = (node: Node | null): boolean => {
  if (!node) return false;
  if (node.nodeType === Node.TEXT_NODE) node = node.parentNode;
  return (node as HTMLElement)?.isContentEditable;
};

const updateFormatState = () => {
  try {
    const formatBlock = document.queryCommandValue("formatBlock");
    currentFormat.value = formatBlock.replace(/<|>/g, "").toLowerCase() || "p";

    const fontName = document.queryCommandValue("fontName");
    currentFont.value = fontName.replace(/['"]/g, "") || "Arial";

    currentSize.value = document.queryCommandValue("fontSize") || "3";
  } catch {}
};
const keepInsideScreen = () => {
  const el = balloonRef.value;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const vw = window.innerWidth;

  // Prevent going out from LEFT
  if (rect.left < 0) {
    balloonPosition.left = "0px";
  }

  // Prevent going out from RIGHT
  if (rect.right > vw) {
    balloonPosition.left = `${vw - rect.width}px`;
  }
};

const adjustPosition = () => {
  if (!balloonRef.value) return;
  nextTick(() => {
    const rect = balloonRef.value!.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = parseFloat(balloonPosition.left);
    let top = parseFloat(balloonPosition.top);

    if (rect.right > viewportWidth - 10) left = viewportWidth - rect.width - 10;
    if (left < 10) left = 10;
    if (top < 10) top = 10;
    if (rect.bottom > viewportHeight - 10) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const selRect = selection.getRangeAt(0).getBoundingClientRect();
        top = selRect.bottom + 10;
      }
    }

    balloonPosition.left = `${left}px`;
    balloonPosition.top = `${top}px`;
  });
};

const handleSelection = () => {
  if (isDragging.value) return;

  const selection = window.getSelection();
  if (selection && selection.rangeCount > 0) {
    savedRange = selection.getRangeAt(0).cloneRange();
  }

  if (
    selection &&
    selection.toString().length > 0 &&
    isEditable(selection.anchorNode)
  ) {
    const rect = selection.getRangeAt(0).getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      showBalloon.value = false;
      return;
    }

    nextTick(() => {
      if (balloonRef.value) {
        const balloonWidth = balloonRef.value.offsetWidth;
        const balloonHeight = balloonRef.value.offsetHeight;

        const baseLeft = rect.left + rect.width / 2 - balloonWidth / 2;
        const baseTop = rect.top - balloonHeight - 10;

        balloonPosition.left = `${baseLeft}px`;
        balloonPosition.top = `${baseTop}px`;
        adjustPosition();
      }
    });

    showBalloon.value = true;
    updateFormatState();
  }
};

// Dragging
const startDrag = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (
    target.tagName === "BUTTON" ||
    target.tagName === "INPUT" ||
    target.tagName === "SELECT" ||
    target.closest(".no-drag")
  )
    return;

  isDragging.value = true;
  startPos.x = event.clientX;
  startPos.y = event.clientY;

  document.addEventListener("mousemove", onDrag);
  document.addEventListener("mouseup", stopDrag);
};

const onDrag = (event: MouseEvent) => {
  if (!isDragging.value) return;
  const dx = event.clientX - startPos.x;
  const dy = event.clientY - startPos.y;

  const currentLeft = parseFloat(balloonPosition.left);
  const currentTop = parseFloat(balloonPosition.top);

  balloonPosition.left = `${currentLeft + dx}px`;
  balloonPosition.top = `${currentTop + dy}px`;
  keepInsideScreen();
  startPos.x = event.clientX;
  startPos.y = event.clientY;
};

const stopDrag = () => {
  isDragging.value = false;
  document.removeEventListener("mousemove", onDrag);
  document.removeEventListener("mouseup", stopDrag);
};

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node;
  if (balloonRef.value?.contains(target)) return;

  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) showBalloon.value = false;
};

// Commands
const executeCommand = (
  command: string,
  value: string | null = null,
  event?: Event
) => {
  if (savedRange) {
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(savedRange);
  }

  document.execCommand(command, false, value ?? undefined);

  if (event) {
    const btn = event.target as HTMLElement;
    btn.style.transform = "scale(0.92)";
    setTimeout(() => (btn.style.transform = "scale(1)"), 100);
  }

  updateFormatState();

  const selection = window.getSelection();
  if (selection && selection.anchorNode) {
    const editableParent = (
      selection.anchorNode.nodeType === Node.TEXT_NODE
        ? selection.anchorNode.parentNode
        : selection.anchorNode
    ) as HTMLElement;
    if (editableParent?.isContentEditable) editableParent.focus();
  }
};

// Format, font, size
const changeFontName = (e: Event) =>
  executeCommand("fontName", (e.target as HTMLSelectElement).value, e);
const changeFontSize = (e: Event) =>
  executeCommand("fontSize", (e.target as HTMLSelectElement).value, e);

// Colors
const changeTextColor = (event: Event) =>
  executeCommand("foreColor", (event.target as HTMLInputElement).value, event);
const changeBackgroundColor = (event: Event) =>
  executeCommand("backColor", (event.target as HTMLInputElement).value, event);

// Uppercase / Lowercase
const changeCase = (type: "uppercase" | "lowercase") => {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return;

  const range = selection.getRangeAt(0);
  const newText =
    type === "uppercase"
      ? range.toString().toUpperCase()
      : range.toString().toLowerCase();
  executeCommand("insertText", newText);
};

// Active command
const isActive = (command: string) => {
  try {
    return document.queryCommandState(command);
  } catch {
    return false;
  }
};

// Links
const insertLink = () => {
  const url = prompt("Enter URL:", "https://");
  if (url) executeCommand("createLink", url);
};

// Close toolbar with ESC
const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === "Escape" && showBalloon.value) {
    showBalloon.value = false;
    event.preventDefault();
  }
};

onMounted(() => {
  document.addEventListener("mouseup", handleSelection);
  document.addEventListener("keyup", handleSelection);
  document.addEventListener("mousedown", handleClickOutside);
  document.addEventListener("keydown", handleKeyDown);
});

onUnmounted(() => {
  document.removeEventListener("mouseup", handleSelection);
  document.removeEventListener("keyup", handleSelection);
  document.removeEventListener("mousedown", handleClickOutside);
  document.removeEventListener("keydown", handleKeyDown);
});
</script>

<style scoped>
.balloon-toolbar {
  position: fixed;
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  border-radius: 12px;
  padding: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1);
  z-index: 9999;
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  transform: translateY(10px) scale(0.95);
  cursor: move;
  max-width: 90vw;
  backdrop-filter: blur(10px);
}

.balloon-toolbar.active {
  opacity: 1;
  pointer-events: all;
  animation: slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.balloon-toolbar.compact .toolbar-group {
  display: none;
}

.balloon-toolbar.compact .toolbar-group:first-of-type,
.balloon-toolbar.compact .toolbar-group:nth-of-type(2),
.balloon-toolbar.compact .toolbar-group:last-of-type {
  display: flex;
}

.drag-handle {
  cursor: move;
  color: rgba(255, 255, 255, 0.4);
  padding: 4px 6px;
  font-size: 12px;
  user-select: none;
  transition: color 0.2s;
}

.drag-handle:hover {
  color: rgba(255, 255, 255, 0.7);
}

.toolbar-group {
  display: flex;
  gap: 2px;
  padding: 4px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 6px;
  align-items: center;
}

.toolbar-btn {
  background: transparent;
  border: none;
  color: white;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.toolbar-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
}

.toolbar-btn:active {
  transform: scale(0.95);
}

.toolbar-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.toolbar-btn.active::after {
  content: "";
  position: absolute;
  bottom: 2px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 1px;
}

.toolbar-separator {
  width: 1px;
  height: 24px;
  background: linear-gradient(
    to bottom,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
  margin: 0 4px;
}

.toolbar-select {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: white;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  outline: none;
  height: 32px;
  transition: all 0.2s;
  min-width: 100px;
}

.toolbar-select:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}

.toolbar-select:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

.toolbar-select option {
  background: #2c3e50;
  color: white;
  padding: 8px;
}

.size-select {
  min-width: 60px;
}

.color-wrapper {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-wrapper:hover {
  transform: scale(1.1);
  background: rgba(255, 255, 255, 0.1);
}

.color-picker {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  border: none;
}

.color-label {
  font-weight: bold;
  font-size: 14px;
  color: white;
  pointer-events: none;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.compact-toggle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.7);
}

.compact-toggle:hover {
  color: white;
}

.close-btn {
  color: #ff6b6b;
  font-size: 16px;
}

.close-btn:hover {
  background: rgba(255, 107, 107, 0.2);
  color: #ff8787;
}

/* Mobile Responsiveness */
@media (max-width: 768px) {
  .balloon-toolbar {
    max-width: 95vw;
    overflow-x: auto;
    overflow-y: hidden;
    flex-wrap: nowrap;
    padding: 6px;
    gap: 4px;
  }

  .toolbar-btn {
    min-width: 32px;
    padding: 6px 10px;
    font-size: 13px;
  }

  .toolbar-select {
    min-width: 80px;
    font-size: 11px;
    padding: 4px 8px;
  }

  .toolbar-group {
    flex-shrink: 0;
  }
}

/* Scrollbar styling for mobile */
.balloon-toolbar::-webkit-scrollbar {
  height: 4px;
}

.balloon-toolbar::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 2px;
}

.balloon-toolbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.balloon-toolbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>

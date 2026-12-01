// TAB SWITCHING

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

tabs.forEach(tab => {
    tab.addEventListener("click", () => {

        tabs.forEach(t => t.classList.remove("active"));
        panels.forEach(p => p.classList.remove("active"));

        tab.classList.add("active");

        const target = tab.dataset.tab;

        document.getElementById(target)
            .classList.add("active");
    });
});



// DARK MODE

const themeBtn = document.getElementById("themeBtn");

chrome.storage.local.get(["darkMode"]).then(data => {

    if (data.darkMode) {
        document.body.classList.add("dark");
        themeBtn.textContent = "☀️";
    }
});

themeBtn.addEventListener("click", async () => {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark ? "☀️" : "🌙";

    await chrome.storage.local.set({
        darkMode: isDark
    });
});
// TASK LIST

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskDeadline = document.getElementById("taskDeadline");

let tasks = [];

async function loadTasks() {
    const data = await chrome.storage.local.get(["tasks"]);

    tasks = data.tasks || [];

    renderTasks();
}

function renderTasks() {

    taskList.innerHTML = "";

    // Get today's date in local format (YYYY-MM-DD)
    const today = new Date();
    const todayDate = 
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    tasks.forEach((task, index) => {

        const li = document.createElement("li");

        // TASK TEXT
        const taskText = document.createElement("span");
        taskText.textContent = task.text;
        taskText.className = "taskText";

        if (task.done) {
            taskText.classList.add("done");
        }

        taskText.addEventListener("click", () => {
            tasks[index].done = !tasks[index].done;
            saveTasks();
        });

        // DEADLINE DISPLAY
        const deadlineText = document.createElement("small");

        if (task.deadline) {

            deadlineText.textContent = "Due: " + task.deadline;
            deadlineText.className = "taskDeadlineText";

            if (task.deadline < todayDate && !task.done) {
                deadlineText.textContent = "Overdue: " + task.deadline;
                deadlineText.classList.add("overdue");
            }
            else if (task.deadline === todayDate && !task.done) {
                deadlineText.textContent = "Due Today!";
                deadlineText.classList.add("dueToday");
            }

        }

        // DELETE BUTTON
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "X";
        deleteBtn.className = "deleteBtn";

        deleteBtn.addEventListener("click", () => {
            tasks.splice(index, 1);
            saveTasks();
        });

        // TASK LAYOUT
        const taskContent = document.createElement("div");
        taskContent.className = "taskContent";

        taskContent.append(taskText);

        if (task.deadline) {
            taskContent.append(deadlineText);
        }

        li.append(taskContent, deleteBtn);
        taskList.appendChild(li);
    });
}

async function saveTasks() {
    await chrome.storage.local.set({ tasks });
    renderTasks();
}

addTaskBtn.addEventListener("click", () => {

    const text = taskInput.value.trim();

    if (!text) return;

    tasks.push({
        text: text,
        done: false,
        deadline: taskDeadline.value
    });

    taskInput.value = "";
    taskDeadline.value = "";

    saveTasks();
});

taskInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        addTaskBtn.click();
    }
});

loadTasks();
// WEBPAGE SAVER

const savePageBtn = document.getElementById("savePageBtn");
const savedList = document.getElementById("savedList");
const searchSaved = document.getElementById("searchSaved");

let savedPages = [];

async function loadSavedPages() {

    const data = await chrome.storage.local.get(["savedPages"]);

    savedPages = data.savedPages || [];

    renderSavedPages();
}

function renderSavedPages() {

    savedList.innerHTML = "";

    const searchText = searchSaved.value.toLowerCase().trim();

    const filteredPages = savedPages.filter(page => {

        return page.title.toLowerCase().includes(searchText) ||
               page.url.toLowerCase().includes(searchText);
    });

    filteredPages.forEach(page => {

        const index = savedPages.indexOf(page);

        const li = document.createElement("li");

        const link = document.createElement("a");

        link.textContent = page.title;
        link.href = page.url;
        link.target = "_blank";
        link.style.flex = "1";
        link.style.overflowWrap = "anywhere";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "X";
        deleteBtn.className = "deleteBtn";

        deleteBtn.addEventListener("click", async () => {

            savedPages.splice(index, 1);

            await chrome.storage.local.set({
                savedPages: savedPages
            });

            renderSavedPages();
            // SEARCH SAVED WEBPAGES

searchSaved.addEventListener("input", () => {
    renderSavedPages();
});
    



        li.append(link, deleteBtn);
        savedList.appendChild(li);
    });

    if (filteredPages.length === 0) {

        const li = document.createElement("li");

        li.textContent = searchText
            ? "No matching webpages found."
            : "No webpages saved yet.";

        savedList.appendChild(li);
    }


        li.append(link, deleteBtn);
        savedList.appendChild(li);
    });
}

savePageBtn.addEventListener("click", async () => {

    const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    const currentTab = tabs[0];

    if (!currentTab || !currentTab.url) {
        return;
    }

    const alreadySaved = savedPages.some(
        page => page.url === currentTab.url
    );

    if (alreadySaved) {
        savePageBtn.textContent = "Already Saved ✓";
        return;
    }

    savedPages.push({
        title: currentTab.title || currentTab.url,
        url: currentTab.url
    });

    await chrome.storage.local.set({
        savedPages: savedPages
    });

    renderSavedPages();

    savePageBtn.textContent = "Saved ✓";

    setTimeout(() => {
        savePageBtn.textContent = "+ Save Current Page";
    }, 1500);
});

loadSavedPages();
// QUICK CALCULATOR

const calcInput = document.getElementById("calcInput");
const calculateBtn = document.getElementById("calculateBtn");
const calcResult = document.getElementById("calcResult");

function calculate() {

    const expression = calcInput.value.trim();

    const match = expression.match(
        /^(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)$/
    );

    if (!match) {
        calcResult.textContent = "Enter: number operator number";
        return;
    }

    const num1 = Number(match[1]);
    const operator = match[2];
    const num2 = Number(match[3]);

    let result;

    switch (operator) {

        case "+":
            result = num1 + num2;
            break;

        case "-":
            result = num1 - num2;
            break;

        case "*":
            result = num1 * num2;
            break;

        case "/":
            if (num2 === 0) {
                calcResult.textContent = "Cannot divide by zero";
                return;
            }

            result = num1 / num2;
            break;
    }

    calcResult.textContent = "Result: " + result;
}

calculateBtn.addEventListener("click", calculate);

calcInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        calculate();
    }
});
// INTERNAL KEYBOARD SHORTCUTS

document.addEventListener("keydown", event => {

    if (!event.altKey) return;

    const tabNumber = event.key;

    const tabMap = {
        "1": "notes",
        "2": "tasks",
        "3": "saved",
        "4": "calc"
    };

    const target = tabMap[tabNumber];

    if (!target) return;

    event.preventDefault();

    document.querySelector(
        `.tab[data-tab="${target}"]`
    ).click();
});
// MULTIPLE NOTES SYSTEM

const noteTitle = document.getElementById("noteTitle");
const noteInput = document.getElementById("noteInput");
const noteStatus = document.getElementById("noteStatus");

const newNoteBtn = document.getElementById("newNoteBtn");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const deleteNoteBtn = document.getElementById("deleteNoteBtn");

const notesList = document.getElementById("notesList");

let notes = [];
let selectedNoteId = null;


// LOAD NOTES

async function loadNotes() {

    const data = await chrome.storage.local.get([
        "notes",
        "studentNote"
    ]);

    // Load existing multiple notes
    if (Array.isArray(data.notes)) {

        notes = data.notes;

    } else {

        notes = [];

        // Migrate old Phase 1 note
        if (data.studentNote) {

            notes.push({
                id: Date.now(),
                title: "My Previous Note",
                content: data.studentNote,
                updatedAt: new Date().toLocaleString()
            });

            await chrome.storage.local.set({
                notes: notes
            });
        }
    }

    renderNotes();
}


// DISPLAY NOTES

function renderNotes() {

    notesList.innerHTML = "";

    notes.forEach(note => {

        const li = document.createElement("li");

        const textContainer = document.createElement("div");
        textContainer.className = "noteItemText";

        const title = document.createElement("strong");
        title.textContent = note.title;

        const date = document.createElement("small");
        date.textContent = note.updatedAt;

        textContainer.append(title, date);

        li.appendChild(textContainer);

        // Select note for editing
        li.addEventListener("click", () => {

            selectedNoteId = note.id;

            noteTitle.value = note.title;
            noteInput.value = note.content;

            noteStatus.textContent = "Editing: " + note.title;
        });

        notesList.appendChild(li);
    });

    if (notes.length === 0) {

        const li = document.createElement("li");

        li.textContent = "No notes saved yet.";

        notesList.appendChild(li);
    }
}


// CREATE NEW NOTE

newNoteBtn.addEventListener("click", () => {

    selectedNoteId = null;

    noteTitle.value = "";
    noteInput.value = "";

    noteStatus.textContent = "Write a new note.";

    noteTitle.focus();
});


// SAVE NOTE

saveNoteBtn.addEventListener("click", async () => {

    const title = noteTitle.value.trim();
    const content = noteInput.value.trim();

    if (!title) {
        noteStatus.textContent = "Please enter a note title.";
        noteTitle.focus();
        return;
    }

    if (!content) {
        noteStatus.textContent = "Please write some note content.";
        noteInput.focus();
        return;
    }

    const currentDate = new Date().toLocaleString();

    if (selectedNoteId !== null) {

        // UPDATE EXISTING NOTE

        const note = notes.find(
            n => n.id === selectedNoteId
        );

        if (note) {

            note.title = title;
            note.content = content;
            note.updatedAt = currentDate;
        }

    } else {

        // CREATE NEW NOTE

        const newNote = {
            id: Date.now(),
            title: title,
            content: content,
            updatedAt: currentDate
        };

        notes.push(newNote);

        selectedNoteId = newNote.id;
    }

    await chrome.storage.local.set({
        notes: notes
    });

    renderNotes();

    noteStatus.textContent = "Note saved successfully ✓";
});


// DELETE NOTE

deleteNoteBtn.addEventListener("click", async () => {

    if (selectedNoteId === null) {

        noteStatus.textContent = "Select a note first.";
        return;
    }

    notes = notes.filter(
        note => note.id !== selectedNoteId
    );

    await chrome.storage.local.set({
        notes: notes
    });

    selectedNoteId = null;

    noteTitle.value = "";
    noteInput.value = "";

    renderNotes();

    noteStatus.textContent = "Note deleted successfully.";
});


// LOAD NOTES WHEN POPUP OPENS

loadNotes();
// EXPORT SELECTED NOTE

const exportNoteBtn = document.getElementById("exportNoteBtn");

exportNoteBtn.addEventListener("click", () => {

    if (selectedNoteId === null) {

        noteStatus.textContent = "Select a saved note first.";
        return;
    }

    const note = notes.find(
        n => n.id === selectedNoteId
    );

    if (!note) {

        noteStatus.textContent = "Note not found.";
        return;
    }

    const textContent =
        "Title: " + note.title + "\n" +
        "Updated: " + note.updatedAt + "\n\n" +
        note.content;

    downloadTextFile(
        textContent,
        note.title + ".txt"
    );

    noteStatus.textContent = "Note exported successfully ✓";
});
// TEXT FILE DOWNLOAD FUNCTION

function downloadTextFile(content, filename) {

    // Create a text file
    const blob = new Blob(
        [content],
        { type: "text/plain;charset=utf-8" }
    );

    // Create a temporary download URL
    const url = URL.createObjectURL(blob);

    // Create a temporary download link
    const link = document.createElement("a");

    link.href = url;
    link.download = filename.replace(/[\\/:*?"<>|]/g, "_");

    // Trigger download
    document.body.appendChild(link);
    link.click();

    // Remove temporary link
    link.remove();

    // Release the temporary URL
    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}
// EXPORT ALL NOTES

const exportAllNotesBtn = document.getElementById(
    "exportAllNotesBtn"
);

exportAllNotesBtn.addEventListener("click", () => {

    if (notes.length === 0) {

        noteStatus.textContent = "No notes available to export.";
        return;
    }

    let allNotesContent = "";

    notes.forEach((note, index) => {

        allNotesContent +=
            "NOTE " + (index + 1) + "\n" +
            "Title: " + note.title + "\n" +
            "Updated: " + note.updatedAt + "\n\n" +
            note.content + "\n\n" +
            "----------------------------------------\n\n";
    });

    downloadTextFile(
        allNotesContent,
        "Smart_Student_All_Notes.txt"
    );

    noteStatus.textContent = "All notes exported successfully ✓";
});
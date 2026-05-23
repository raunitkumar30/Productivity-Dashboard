function openFeatures() {
    var allElems = document.querySelectorAll(".elem");
    var fullElemPage = document.querySelectorAll(".fullElem");
    var fullElemPageBackBtn = document.querySelectorAll(".fullElem .back");

    allElems.forEach(function (elem) {
        elem.addEventListener('click', function () {
            fullElemPage[elem.id].style.display = 'block';
        })
    })

    fullElemPageBackBtn.forEach(function (back) {
        back.addEventListener('click', function () {
            fullElemPage[back.id].style.display = 'none';
        })
    })
}
openFeatures();

function todoFeatures() {
    let form = document.querySelector('.addTask form');
    let taskInput = document.querySelector('.addTask form input');
    let taskDetails = document.querySelector('.addTask form textarea');
    let taskCheckbox = document.querySelector('.addTask form #check');

    var currentTask = [];

    if (localStorage.getItem('currentTask')) {
        currentTask = JSON.parse(localStorage.getItem('currentTask'));
    }
    else {
        console.log('Task List is Empty');
    }

    function renderTask() {
        localStorage.setItem('currentTask', JSON.stringify(currentTask));

        var allTask = document.querySelector('.showTask');
        let sum = '';

        currentTask.forEach(function (elem, idx) {
            sum += `<div class="task">
            <h5>
                ${elem.task} 
                ${elem.imp ? '<span class="imp">IMP</span>' : ''}
            </h5>
            <button class="completeBtn" data-id="${idx}">
                Mark as Completed
            </button>
        </div>`;
        });

        allTask.innerHTML = sum;

        addDeleteFunction(); // ✅ IMPORTANT
    }
    renderTask();

    function addDeleteFunction() {
        var buttons = document.querySelectorAll('.completeBtn');

        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var index = btn.dataset.id;

                currentTask.splice(index, 1);

                renderTask(); // re-render UI
            });
        });
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        currentTask.push({
            task: taskInput.value,
            details: taskDetails.value,
            imp: taskCheckbox.checked
        });

        taskInput.value = '';
        taskDetails.value = '';
        taskCheckbox.checked = false;

        renderTask(); // ✅ enough (NO reload)
    });

}
todoFeatures();

function dailyPlannerFeatures() {
    var dayPlanData = JSON.parse(localStorage.getItem('dayPlanData')) || {};

    var dayPlanner = document.querySelector('.day-planner');

    var hours = Array.from(
        { length: 18 },
        (_, idx) => `${6 + idx}:00 - ${7 + idx}:00`
    );

    var wholeDaySum = '';

    hours.forEach(function (elem, idx) {
        var savedData = dayPlanData[idx] || '';

        wholeDaySum += `
        <div class="day-planner-time">
            <p>${elem}</p>
            <input id="${idx}" type="text" placeholder="Add Task" value="${savedData}">
        </div>
    `;
    });

    dayPlanner.innerHTML = wholeDaySum;

    var dayPlannerInput = document.querySelectorAll('.day-planner-time input');

    dayPlannerInput.forEach(function (elem) {
        elem.addEventListener('input', function () {
            dayPlanData[elem.id] = elem.value;
            localStorage.setItem('dayPlanData', JSON.stringify(dayPlanData));
        });
    });
}
dailyPlannerFeatures();

//motivational quote generator
function motivationFeatures() {
    var quote = document.querySelector(".quote");
    var author = document.querySelector(".author");
    var shareBtn = document.querySelector(".fa-share-nodes");
    var copyBtn = document.querySelector(".fa-clipboard");
    var likeBtn = document.querySelector(".fa-heart");

    async function getQuote() {
        try {
            quote.textContent = "Loading quote...";
            author.textContent = "";

            var response = await fetch("https://dummyjson.com/quotes/random");

            if (!response.ok) {
                throw new Error("API failed");
            }

            var data = await response.json();

            quote.textContent = data.quote;
            author.textContent = `- ${data.author}`;

        } catch (error) {
            quote.textContent = "Failed to load quote";
            author.textContent = "";
            console.log(error);
        }
    }

    function getFullQuote() {
        return `${quote.textContent} ${author.textContent}`;
    }

    shareBtn.addEventListener("click", async function () {
        try {
            var fullQuote = getFullQuote();

            await navigator.clipboard.writeText(fullQuote);

            if (navigator.share) {
                await navigator.share({
                    title: "Motivational Quote",
                    text: fullQuote
                });
            } else {
                alert("Quote copied! Sharing not supported.");
            }

        } catch (error) {
            console.log(error);
        }
    });

    copyBtn.addEventListener("click", async function () {
        try {
            await navigator.clipboard.writeText(getFullQuote());
            alert("Quote copied!");
        } catch (error) {
            console.log(error);
        }
    });

    likeBtn.addEventListener("click", function () {
        likeBtn.classList.toggle("liked");
    });

    getQuote();
}

motivationFeatures();

/** Pomodoro Timer*/
function pomodoroTimerFeatures() {
    var clock = document.querySelector(".pomodoro-clock");
    var startBtn = document.querySelector(".start");
    var restartBtn = document.querySelector(".restart");
    var modeBtns = document.querySelectorAll(".mode");
    var alarmSound = document.querySelector("#alarmSound");
    var timeUpMessage = document.querySelector(".timeup-message");
    var stopAlarmBtn = document.querySelector(".stop-alarm");

    var timer;
    var timeLeft = 25 * 60;
    var isRunning = false;
    var selectedTime = 25;

    function updateDisplay() {
        var minutes = Math.floor(timeLeft / 60);
        var seconds = timeLeft % 60;

        clock.textContent =
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    function showTimeUp() {
        timeUpMessage.style.display = "block";
        alarmSound.play();
    }

    function stopAlarm() {
        alarmSound.pause();
        alarmSound.currentTime = 0;
        timeUpMessage.style.display = "none";
    }

    function startTimer() {
        if (isRunning) {
            clearInterval(timer);
            isRunning = false;
            startBtn.textContent = "start";
            return;
        }

        isRunning = true;
        startBtn.textContent = "pause";

        timer = setInterval(function () {
            if (timeLeft <= 0) {
                clearInterval(timer);
                isRunning = false;
                startBtn.textContent = "start";
                showTimeUp();
                return;
            }

            timeLeft--;
            updateDisplay();
        }, 1000);
    }

    function restartTimer() {
        clearInterval(timer);
        isRunning = false;
        timeLeft = selectedTime * 60;
        startBtn.textContent = "start";

        stopAlarm();
        updateDisplay();

        restartBtn.classList.add("rotate");

        setTimeout(function () {
            restartBtn.classList.remove("rotate");
        }, 500);
    }

    function changeMode(btn) {
        modeBtns.forEach(function (b) {
            b.classList.remove("active");
        });

        btn.classList.add("active");

        selectedTime = Number(btn.dataset.time);
        timeLeft = selectedTime * 60;

        clearInterval(timer);
        isRunning = false;
        startBtn.textContent = "start";

        stopAlarm();
        updateDisplay();
    }

    modeBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
            changeMode(btn);
        });
    });

    startBtn.addEventListener("click", startTimer);
    restartBtn.addEventListener("click", restartTimer);
    stopAlarmBtn.addEventListener("click", stopAlarm);

    updateDisplay();
}

pomodoroTimerFeatures();

/*pomodoro ended*/

/*daily goals started*/
function dailyGoalsFeatures() {
    var goals = JSON.parse(localStorage.getItem('dailyGoalsData')) || [];

    var form = document.querySelector('#addGoalForm');
    var input = document.querySelector('.inputgoal');
    var goalsContainer = document.querySelector('.showGoals');
    var progressText = document.querySelector('.progress-text');
    var progressCount = document.querySelector('.progress-count');
    var progressBarFill = document.querySelector('.progress-bar-fill');
    var resetBtn = document.querySelector('.reset-goals-btn');

    function updateProgress() {
        var total = goals.length;
        var completed = goals.filter(function (g) { return g.completed; }).length;
        var percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        progressText.textContent = `Progress: ${percent}%`;
        progressCount.textContent = `${completed} of ${total} completed`;
        progressBarFill.style.width = `${percent}%`;
    }

    function renderGoals() {
        localStorage.setItem('dailyGoalsData', JSON.stringify(goals));

        var sum = '';
        if (goals.length === 0) {
            sum = `<div style="text-align: center; color: var(--tri2); margin-top: 50px; font-size: 24px; opacity: 0.7;">
                      No goals added yet. Add one to start tracking your progress!
                   </div>`;
        } else {
            goals.forEach(function (elem, idx) {
                sum += `
                <div class="goal-item ${elem.completed ? 'completed' : ''}" data-id="${idx}">
                    <div class="goal-left">
                        <div class="goal-checkbox">
                            <i class="fa-solid fa-check"></i>
                        </div>
                        <span class="goal-text">${elem.text}</span>
                    </div>
                    <button class="delete-goal-btn">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>`;
            });
        }

        goalsContainer.innerHTML = sum;

        addGoalActionListeners();
        updateProgress();
    }

    function addGoalActionListeners() {
        var items = document.querySelectorAll('.goal-item');
        items.forEach(function (item) {
            var index = item.dataset.id;
            var leftPart = item.querySelector('.goal-left');

            leftPart.addEventListener('click', function () {
                goals[index].completed = !goals[index].completed;
                renderGoals();
            });

            var deleteBtn = item.querySelector('.delete-goal-btn');
            deleteBtn.addEventListener('click', function (e) {
                e.stopPropagation(); // Prevent toggling completion on click
                goals.splice(index, 1);
                renderGoals();
            });
        });
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        var goalText = input.value.trim();
        if (goalText === '') return;

        goals.push({
            text: goalText,
            completed: false
        });

        input.value = '';
        renderGoals();
    });

    resetBtn.addEventListener('click', function () {
        if (goals.length === 0) return;
        if (confirm('Are you sure you want to delete all daily goals?')) {
            goals = [];
            renderGoals();
        }
    });

    renderGoals();
}

dailyGoalsFeatures();


var header1Time = document.querySelector('.header1 h1');
var header1Date = document.querySelector('.header1 h2');
var header2Temp = document.querySelector('.header2 h2');
var locationText = document.querySelector('.header1 h4');
var header2Condition = document.querySelector('.header2 h3');
var header2HeatIndex = document.querySelector('.header2 .heat-index');
var header2Humidity = document.querySelector('.header2 .humidity');
var header2WindSpeed = document.querySelector('.header2 .wind-speed');

var data = null;


var apiKey = '74aeb0185d4e4b608a291817262305';

async function weatherAPICall() {
    var response = await fetch(
        `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=auto:ip`
    );

    if (!response.ok) {
        console.log('Weather API call failed');
        return;
    }

    data = await response.json();

    locationText.textContent = `${data.location.name}, ${data.location.region}`;
    header2Temp.textContent = `${data.current.temp_c} °C`;
    header2Condition.textContent = data.current.condition.text;
    header2HeatIndex.textContent = `Heat Index: ${data.current.heatindex_c} °C`;
    header2Humidity.textContent = `Humidity: ${data.current.humidity}%`;
    header2WindSpeed.textContent = `Wind Speed: ${data.current.wind_kph} km/h`;
}

weatherAPICall();

function timeDate() {
    const totalDaysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var date = new Date();
    var dayOfWeek = totalDaysOfWeek[date.getDay()];
    var hours = date.getHours();
    var minutes = date.getMinutes();
    var seconds = date.getSeconds();
    header1Date.innerHTML = `${date.getDate()} ${date.toLocaleString('default', { month: 'long' })}, ${date.getFullYear()}`;
    var ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    header1Time.innerHTML = ` ${dayOfWeek}, ${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} ${ampm}`;
}
setInterval(timeDate, 1000);




function themeSwitcherFeatures() {
    var themeBtn = document.querySelector("#themeSwitcherBtn");

    var themes = {
        default: {
            "--pri": "#0B0F19",
            "--sec": "#151B2E",
            "--tri1": "#242F4D",
            "--tri2": "#F1F5F9",
            "--accent": "#4F46E5"
        },

        purple: {
            "--pri": "#0E0C1B",
            "--sec": "#1A1635",
            "--tri1": "#2A2454",
            "--tri2": "#F3F0FF",
            "--accent": "#9F7AEA"
        },

        green: {
            "--pri": "#060F0E",
            "--sec": "#0F211F",
            "--tri1": "#1A3D39",
            "--tri2": "#F0FDF4",
            "--accent": "#10B981"
        },

        orange: {
            "--pri": "#120D12",
            "--sec": "#211621",
            "--tri1": "#332233",
            "--tri2": "#FFF1F2",
            "--accent": "#F43F5E"
        }
    };

    var themeKeys = Object.keys(themes);
    var savedTheme = localStorage.getItem("dashboardTheme") || "default";

    if (savedTheme && themes[savedTheme]) {
        applyTheme(savedTheme);
    }

    function applyTheme(themeName) {
        var selectedTheme = themes[themeName];

        for (var key in selectedTheme) {
            document.documentElement.style.setProperty(key, selectedTheme[key]);
        }
    }

    if (themeBtn) {
        themeBtn.addEventListener("click", function () {
            var currentTheme = localStorage.getItem("dashboardTheme") || "default";
            var currentIndex = themeKeys.indexOf(currentTheme);
            var nextIndex = (currentIndex + 1) % themeKeys.length;
            var nextTheme = themeKeys[nextIndex];

            applyTheme(nextTheme);
            localStorage.setItem("dashboardTheme", nextTheme);
        });
    }
}

themeSwitcherFeatures();
// main.js - Handles global website logic

// 1. GREETING LOGIC (For Home Page)
function setGreeting() {
    const greetingElement = document.querySelector('h2'); // Selects the first H2
    if (greetingElement && greetingElement.innerText.includes("Good")) {
        const hour = new Date().getHours();
        let greeting = "Good Morning";
        if (hour >= 12 && hour < 17) greeting = "Good Afternoon";
        else if (hour >= 17) greeting = "Good Evening";
        greetingElement.innerText = greeting;
    }
}

// 2. GLOBAL AUDIO PLAYER LOGIC
// Ensures that when one audio plays, others pause (Preventing chaos)
document.addEventListener('play', function(e){
    var audios = document.getElementsByTagName('audio');
    for(var i = 0, len = audios.length; i < len;i++){
        if(audios[i] != e.target){
            audios[i].pause();
        }
    }
}, true);

// Run functions when page loads
window.onload = function() {
    setGreeting();
    console.log("MoodTunes Loaded Successfully");
};
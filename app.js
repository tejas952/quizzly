(function () {
  'use strict';
  var FALLBACK = [
    { question: 'Which language is primarily used for styling web pages?', correct: 'CSS', answers: ['HTML', 'CSS', 'Python', 'Rust'] },
    { question: 'What does HTML stand for?', correct: 'HyperText Markup Language', answers: ['HyperText Markup Language', 'High Text Markup Language', 'Hyper Tabular Markup Language', 'None of these'] },
    { question: 'Which company developed JavaScript?', correct: 'Netscape', answers: ['Microsoft', 'Netscape', 'Sun Microsystems', 'Google'] },
    { question: 'Which of these is a JavaScript framework?', correct: 'React', answers: ['Django', 'Rails', 'React', 'Flask'] },
    { question: 'What does CSS stand for?', correct: 'Cascading Style Sheets', answers: ['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'] },
    { question: 'Which keyword declares a constant in JavaScript?', correct: 'const', answers: ['let', 'var', 'const', 'static'] },
    { question: 'Which method adds an element to the end of an array?', correct: 'push', answers: ['pop', 'shift', 'push', 'unshift'] },
    { question: 'What is the capital of Japan?', correct: 'Tokyo', answers: ['Kyoto', 'Seoul', 'Tokyo', 'Beijing'] },
    { question: 'Which planet is known as the Red Planet?', correct: 'Mars', answers: ['Venus', 'Mars', 'Jupiter', 'Mercury'] },
    { question: 'How many colors are in a rainbow?', correct: '7', answers: ['5', '6', '7', '8'] }
  ];
  var $ = function (id) { return document.getElementById(id); };
  var questions = [], index = 0, score = 0, perQuestion = 100, time = 30, timer = null, answered = false;

  function decode(s) { var d = document.createElement('textarea'); d.innerHTML = s; return d.value; }
  function shuffle(arr) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  function normalize(items) {
    return items.map(function (q) {
      var answers = (q.incorrect_answers || q.answers.filter(function (a) { return a !== q.correct; })).slice();
      answers.push(q.correct); shuffle(answers);
      return { question: decode(q.question), correct: decode(q.correct_answer || q.correct), answers: answers.map(decode) };
    });
  }
  async function loadCategories() {
    try {
      var res = await fetch('https://opentdb.com/api_category.php');
      var data = await res.json();
      var sel = $('category');
      (data.trivia_categories || []).forEach(function (c) {
        var o = document.createElement('option'); o.value = c.id; o.textContent = c.name; sel.appendChild(o);
      });
    } catch (e) { /* offline mode */ }
  }
  async function getQuestions() {
    var n = Number($('count').value), cat = $('category').value, diff = $('difficulty').value;
    var url = 'https://opentdb.com/api.php?amount=' + n + '&type=multiple';
    if (cat) url += '&category=' + cat;
    if (diff) url += '&difficulty=' + diff;
    try {
      var res = await fetch(url);
      var data = await res.json();
      if (data.response_code === 0 && data.results && data.results.length) {
        questions = normalize(data.results); return true;
      }
      throw new Error('No results');
    } catch (e) {
      questions = normalize(shuffle(FALLBACK.slice()).slice(0, Math.min(n, FALLBACK.length)));
      return false;
    }
  }
  function stopTimer() { clearInterval(timer); timer = null; }
  function tick() {
    time--;
    $('timer').textContent = time + 's';
    $('timefill').style.width = (time / 30 * 100) + '%';
    if (time <= 0) { stopTimer(); next(null); }
  }
  function showQuestion() {
    var q = questions[index];
    answered = false; time = 30;
    $('progress').textContent = 'Question ' + (index + 1) + ' of ' + questions.length;
    $('score').textContent = score + ' pts';
    $('timer').textContent = '30s';
    $('timefill').style.width = '100%';
    $('question').textContent = q.question;
    var box = $('answers'); box.innerHTML = '';
    q.answers.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'answer'; b.textContent = a;
      b.addEventListener('click', function () {
        if (answered) return;
        answered = true; stopTimer();
        var correct = a === q.correct;
        if (correct) score += perQuestion + time * 2;
        b.classList.add(correct ? 'correct' : 'wrong');
        Array.prototype.forEach.call(box.children, function (child) {
          child.disabled = true;
          if (child.textContent === q.correct) child.classList.add('correct');
        });
        $('score').textContent = score + ' pts';
        setTimeout(next, 700);
      });
      box.appendChild(b);
    });
    stopTimer(); timer = setInterval(tick, 1000);
  }
  function next(chosen) {
    stopTimer();
    index++;
    if (index < questions.length) showQuestion(); else finish();
  }
  function finish() {
    $('quiz').classList.add('hidden');
    $('result').classList.remove('hidden');
    var max = questions.length * (perQuestion + 30 * 2);
    var pct = Math.round((score / max) * 100);
    $('final').innerHTML = 'You scored <strong>' + score + '</strong> points (' + pct + '%).';
    var review = $('review'); review.innerHTML = '';
    questions.forEach(function (q, i) {
      var d = document.createElement('div');
      d.className = 'ok';
      d.innerHTML = '<strong>' + (i + 1) + '. ' + q.question + '</strong><br>Answer: ' + q.correct;
      review.appendChild(d);
    });
  }
  $('begin').addEventListener('click', async function () {
    $('msg').textContent = 'Loading questions…';
    var offline = !(await getQuestions());
    $('msg').textContent = offline ? 'Using offline question set (API unavailable).' : '';
    $('setup').classList.add('hidden'); $('result').classList.add('hidden');
    $('quiz').classList.remove('hidden');
    index = 0; score = 0; showQuestion();
  });
  $('again').addEventListener('click', function () {
    $('result').classList.add('hidden'); $('setup').classList.remove('hidden');
  });
  loadCategories();
})();

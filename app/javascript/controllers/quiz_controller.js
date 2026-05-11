import { Controller } from "@hotwired/stimulus"
import { get, post } from "@rails/request.js"

export default class extends Controller {
  static values = {
    questionsEndpoint: String,
    answersEndpoint: String,
    questionsPerPage: { type: Number, default: 0 }
  }

  static targets = ["submit", "results"]

  async connect() {
    this.quiz = await this.#getQuestions()

    this.#render()
  }

  selectAnswer(event) {
    const optionsContainer = event.target.closest("[data-quiz-question-index]")
    const questionIndex = parseInt(optionsContainer.dataset.quizQuestionIndex, 10)
    const selectedOption = parseInt(event.target.value, 10)

    this.quiz.answer(questionIndex, selectedOption)

    this.submitTarget.disabled = !this.quiz.isComplete
  }

  async submit() {
    const payload = {
      answers: this.quiz.answers,
      result: this.quiz.result()
    }

    if (this.hasAnswersEndpointValue) {
      await post(this.answersEndpointValue, {
        body: JSON.stringify(payload)
      })
    }

    this.#showResults()
  }

  // private

  get #questions() {
    const perPage = this.questionsPerPageValue || this.quiz.totalQuestions
    const start = 0
    const end = Math.min(perPage, this.quiz.totalQuestions)

    return this.quiz.questions.slice(start, end)
  }

  async #getQuestions() {
    if (this.hasQuestionsEndpointValue) {
      try {
        const response = await get(this.questionsEndpointValue, { responseKind: "json" })

        if (response?.questions?.length > 0) return new QuizData(response.questions)
      } catch (error) {
        console.warn("Failed to load questions from endpoint, using defaults:", error)
      }
    }

    return QuizData.default()
  }

  #render() {
    this.#questions.forEach((question, questionIndex) => {
      const selected = this.quiz.getAnswer(questionIndex)

      this.submitTarget.insertAdjacentHTML("beforebegin", `
        <fieldset>
          <legend>${questionIndex + 1}. ${question.question}</legend>

          <div data-quiz-question-index="${questionIndex}">
            ${question.options.map((optionText, optionIndex) => `
              <label>
                <input type="radio" name="question-${questionIndex}" value="${optionIndex}" ${selected === optionIndex ? 'checked' : ''} data-action="change->quiz#selectAnswer">

                <span>${optionText}</span>
              </label>
            `).join("")}
          </div>
        </fieldset>
      `)
    })
  }

  #showResults() {
    const correct = this.quiz.correctCount()
    const total = this.quiz.totalQuestions

    const fieldsets = this.element.querySelectorAll("fieldset")
    fieldsets.forEach(fieldset => fieldset.remove())

    this.resultsTarget.innerHTML = `<div>${correct} out of ${total} correct</div>`
    this.submitTarget.hidden = true
  }
}

class QuizData {
  constructor(questions) {
    this.questions = questions
    this.index = 0
    this.answers = {}
  }

  get currentQuestion() {
    return this.questions[this.index]
  }

  get totalQuestions() {
    return this.questions.length
  }

  get isComplete() {
    return Object.keys(this.answers).length === this.totalQuestions
  }

  answer(questionIndex, selectedOption) {
    this.answers[questionIndex] = selectedOption
  }

  getAnswer(questionIndex) {
    return this.answers[questionIndex]
  }

  correctCount() {
    return this.questions.filter((question, questionIndex) => {
      const answer = this.answers[questionIndex]

      return answer !== undefined && answer === question.correct
    }).length
  }

  result() {
    return this.questions.reduce((accumulate, question, questionIndex) => {
      const answer = this.answers[questionIndex]
      return accumulate + ((answer === question.correct) ? Math.pow(2, this.questions.length - 1 - questionIndex) : 0)
    }, 0)
  }

  static default() {
    return new QuizData([
      {
        question: "What is \"Hi\" in binary?",
        options: [
          "01001000 01101001",
          "01000111 01101001",
          "01001000 01110011",
          "01000001 01101001"
        ],

        correct: 0
      },

      {
        question: "01100001 represents which character?",
        options: ["a", "b", "A", "z"],
        correct: 0
      },

      {
        question: "Which is the binary for \"Cat\"?",
        options: [
          "01000011 01100001 01110100",
          "01000011 01100001 01110011",
          "01000010 01100001 01110100",
          "01000011 01100010 01110100"
        ],

        correct: 0
      },

      {
        question: "Binary 01100111 01101111 01101111 01100100 equals what?",
        options: ["good", "gold", "go", "food"],
        correct: 0
      },

      {
        question: "What is the digit \"6\" in binary?",
        options: ["00110110", "00110100", "00111000", "00110010"],
        correct: 0
      },

      {
        question: "What is \"Bye\" in binary?",
        options: [
          "01000010 01111001 01100101",
          "01000010 01111001 01100111",
          "01000010 01111001 01100110",
          "01000010 01111001 01101001"
        ],

        correct: 0
      }
    ])
  }
}

class QuizzesController < ApplicationController
  def index
    render json: {
      questions: [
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
      ]
    }
  end


  def create
    Rails.logger.info "Quiz submission: #{params.permit!.to_h}"

    head :ok
  end
end

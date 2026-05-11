Rails.application.routes.draw do
  root to: "pages#show"

  resources :quizzes, only: %w[index create]
end

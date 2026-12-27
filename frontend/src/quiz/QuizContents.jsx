import { useState } from "react";
import { toast } from 'sonner';
import { useNavigate } from "react-router-dom";
import api from "../../Axios";
import AuthLayout, { buttonClass, FieldError } from "../components/AuthLayout";
import PawLoader from "../components/PawLoader";
import dogPeek from "../assets/pet-dog-peek.png";
import catPeek from "../assets/pet-cat-peek.png";

const PET_QUIZ_QUESTIONS = [
  {
    id: "energy",
    question: "How active is your daily lifestyle?",
    choices: [
      { label: "I'm a couch potato", value: 2 },
      { label: "I enjoy regular walks", value: 6 },
      { label: "I'm always on the move", value: 10 }
    ]
  },
  {
    id: "independence",
    question: "How much time are you away from home?",
    choices: [
      { label: "Rarely (WFH or retired)", value: 2 },
      { label: "Standard 8-hour workday", value: 6 },
      { label: "Very busy or travel often", value: 10 }
    ]
  },
  {
    id: "kids",
    question: "Do you have children or frequent visitors?",
    choices: [
      { label: "No, it's just me", value: 2 },
      { label: "Sometimes people visit", value: 6 },
      { label: "Yes, often", value: 10 }
    ]
  },
  {
    id: "space",
    question: "What is your living situation like?",
    choices: [
      { label: "Small studio or apartment", value: 2 },
      { label: "Townhouse with a yard", value: 6 },
      { label: "Large house with a garden", value: 10 }
    ]
  },
  {
    id: "shedding",
    question: "How do you feel about pet hair and cleaning?",
    choices: [
      { label: "I have allergies or need it clean", value: 1 },
      { label: "I don't mind a little fur", value: 5 },
      { label: "Fur is not an issue", value: 10 }
    ]
  }
];

function Paw({ active, animate }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`h-5 w-5 ${active ? "fill-[#0B7A58]" : "fill-[#D6E2DD]"} ${animate ? "quiz-paw-pop" : ""}`}
      aria-hidden="true"
    >
      <ellipse cx="50" cy="68" rx="26" ry="22" />
      <ellipse cx="16" cy="44" rx="11" ry="15" />
      <ellipse cx="37" cy="22" rx="11" ry="15" />
      <ellipse cx="63" cy="22" rx="11" ry="15" />
      <ellipse cx="84" cy="44" rx="11" ry="15" />
    </svg>
  );
}

function QuizContents() {
  const [responses, setResponses] = useState({});
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState("next");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const totalCount = PET_QUIZ_QUESTIONS.length;
  const question = PET_QUIZ_QUESTIONS[current];
  const selected = responses[question.id];
  const isLast = current === totalCount - 1;

  const handleSelect = (questionId, value) => {
    setError(null);
    setResponses(prev => ({ ...prev, [questionId]: value }));
  };

  const goNext = async () => {
    if (selected === undefined) return;

    if (!isLast) {
      setDirection("next");
      setCurrent(c => c + 1);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.post("/pet/test", {
        energy: responses.energy,
        independence: responses.independence,
        kids: responses.kids,
        space: responses.space,
        shedding: responses.shedding
      });

      console.log("Response:", response.data);

      setTimeout(() => {
        navigate("/swipe", { state: { fromQuiz: true } });
      }, 1800);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save preferences");
      setError(err.response?.data?.message || err.message);
      setLoading(false);
    }
  };

  const goBack = () => {
    if (current === 0 || loading) return;
    setDirection("prev");
    setCurrent(c => c - 1);
  };

  if (loading) {
    return <PawLoader message="Taking you home…" />;
  }

  return (
    <AuthLayout pet={current === 0 ? dogPeek : catPeek}>
      <div
        key={current}
        className={direction === "next" ? "quiz-slide-next" : "quiz-slide-prev"}
      >
        {/* Progress paws */}
        <div className="flex items-center justify-center gap-2.5">
          {PET_QUIZ_QUESTIONS.map((q, i) => (
            <Paw
              key={`${i}-${i <= current}`}
              active={i <= current}
              animate={i === current}
            />
          ))}
        </div>
        <p className="mt-2 text-center text-[13px] font-semibold text-[#4B5563]">
          Question {current + 1} of {totalCount}
        </p>

        {/* Question */}
        <h1 className="mt-4 text-center text-[24px] font-extrabold leading-tight tracking-tight text-[#0B0B0B]">
          {question.question}
        </h1>

        {/* Choices */}
        <div className="mt-5 flex flex-col gap-3">
          {question.choices.map((choice) => {
            const isSelected = selected === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => handleSelect(question.id, choice.value)}
                disabled={loading}
                className={`flex w-full items-center gap-3 rounded-[22px] border px-5 py-3.5 text-left text-[15px] font-semibold transition-all duration-200 active:scale-[0.99] ${
                  isSelected
                    ? "border-[#0B7A58] bg-[#EDF7F2] text-[#0B0B0B]"
                    : "border-[#C9D3DD] bg-white text-[#1F2937] hover:border-[#0E8F68]/60"
                }`}
              >
                <span
                  className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    isSelected ? "border-[#0B7A58]" : "border-[#8A97A3]"
                  }`}
                >
                  {isSelected && <span className="h-[9px] w-[9px] rounded-full bg-[#0B7A58]" />}
                </span>
                {choice.label}
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="mt-5 flex items-center gap-3">
          {current > 0 && (
            <button
              type="button"
              onClick={goBack}
              disabled={loading}
              className="rounded-full border-[1.5px] border-[#0B0B0B] bg-white px-7 py-3.5 text-[15px] font-bold text-[#0B0B0B] transition hover:bg-[#f3f3f3] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Back
            </button>
          )}

          <button
            type="button"
            onClick={goNext}
            disabled={selected === undefined}
            className={`${buttonClass} flex-1 ${selected === undefined ? "!bg-[#A9A9A9] hover:!bg-[#A9A9A9]" : ""}`}
          >
            {isLast ? "Find my match" : "Next"}
          </button>
        </div>

        {error && <FieldError>{error}</FieldError>}
      </div>
    </AuthLayout>
  );
}

export default QuizContents;

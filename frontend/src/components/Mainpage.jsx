import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../../Axios";
import PawLoader from "./PawLoader";
import FindPets from "./FindPets";
import MatchReveal from "./MatchReveal";

function Mainpage() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReveal, setShowReveal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // True only when the user lands here straight from the quiz
  const [arrivedFromQuiz] = useState(() => !!location.state?.fromQuiz);

  useEffect(() => {
    const fetchPets = async () => {
      setLoading(true);
      try {
        const res = await api.get("/pet/recommendations");
        const matches = res.data.matches || [];
        setPets(matches);

        // After the test, reveal the first recommended pet with a dramatic effect
        if (arrivedFromQuiz && matches.length > 0) {
          setShowReveal(true);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load your personalized matches.");
      } finally {
        setLoading(false);
      }
    };

    fetchPets();
  }, [arrivedFromQuiz]);

  function clearQuizState() {
    // Drop the navigation state so refreshing doesn't replay the reveal
    navigate(location.pathname, { replace: true, state: null });
  }

  async function handleMeet() {
    const firstPet = pets[0];
    if(!firstPet) return;

    try {
      await api.post(`/pet/adopted/${firstPet.id}`, { decision: "like" });
    } catch (err) {
      console.error(err);
      toast.error("Couldn't save your match");
    }

    // Remove the matched pet so the homepage reveals the 2nd recommended pet
    setPets((prev) => prev.slice(1));
    setShowReveal(false);
    clearQuizState();
  }

  function handleBrowse() {
    setShowReveal(false);
    clearQuizState();
  }

  function handleSwipe(pet, choice) {
    if(!pet || !choice) return;

    api.post(`/pet/adopted/${pet.id}`, { decision: choice }).catch((err) => {
      console.error(err);
      toast.error("Something went wrong saving your swipe");
    });
  }

  if(loading) {
    return <PawLoader message="Taking you home…" />
  }

  if(error) {
    return <p className="text-center text-red-500 mt-10">{error}</p>
  }

  if(showReveal && pets.length > 0) {
    return (
      <MatchReveal
        pet={pets[0]}
        onMeet={handleMeet}
        onBrowse={handleBrowse}
      />
    );
  }

  return <FindPets pets={pets} onSwipe={handleSwipe} />;
}

export default Mainpage;

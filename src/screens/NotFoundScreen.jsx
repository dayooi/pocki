import { useNavigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import BottomNav from '../components/BottomNav.jsx';
import HandButton from '../components/HandButton.jsx';
import { useSaves } from '../store/SavesContext.jsx';

export default function NotFoundScreen() {
  const navigate = useNavigate();
  const { basket } = useSaves();

  return (
    <PhoneFrame>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-12 text-center">
        <p className="font-rounded text-[18px] leading-relaxed airy text-pencil-soft">
          there’s nothing here.
        </p>
        <HandButton onClick={() => navigate('/')}>back to your goal</HandButton>
      </div>
      <BottomNav basketCount={basket.length} />
    </PhoneFrame>
  );
}

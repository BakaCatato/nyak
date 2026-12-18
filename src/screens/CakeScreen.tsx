import { Cake } from 'lucide-react';
import PlaceholderScreen from '../components/PlaceholderScreen';

export default function CakeScreen() {
  return (
    <PlaceholderScreen
      icon={Cake}
      eyebrow="Chapter one"
      title="Make a wish"
      description="A glowing birthday cake with candles you can blow out will live here."
    />
  );
}

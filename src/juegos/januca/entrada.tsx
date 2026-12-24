import { createRoot } from 'react-dom/client';
import './januca.css';
import JanucaGame from './JanucaGame';

createRoot(document.getElementById('raiz')!).render(<JanucaGame />);

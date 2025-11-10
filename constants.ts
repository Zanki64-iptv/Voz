import type { VoiceOption, Option } from './types';

export const VOICES: VoiceOption[] = [
  // Base Voices
  { value: 'Zephyr', label: 'Zephyr (Feminino, Suave)' },
  { value: 'Sadachbia', label: 'Sadachbia (Feminino, Versátil)' },
  { value: 'Kore', label: 'Kore (Masculino, Profundo)' },
  { value: 'Puck', label: 'Puck (Masculino, Jovem)' },
  { value: 'Charon', label: 'Charon (Masculino, Maduro)' },
  { value: 'Fenrir', label: 'Fenrir (Masculino, Forte)' },
];

export const CARTOON_VOICES: VoiceOption[] = [
    { value: 'esquilo', label: 'Esquilo Animado', promptPrefix: 'como um esquilo de desenho animado com uma voz aguda e rápida' },
    { value: 'robo', label: 'Robô Maluco', promptPrefix: 'como um robô com defeito, com uma voz metálica e falhando às vezes' },
    { value: 'monstro', label: 'Monstro Fofinho', promptPrefix: 'com uma voz grave e um pouco boba, como um monstro grande e amigável' },
    { value: 'fada', label: 'Fada Mágica', promptPrefix: 'com uma voz suave, etérea e cantante, como uma fada de contos de fadas' },
    { value: 'pirata', label: 'Pirata Grosseiro', promptPrefix: 'com uma voz rouca e exagerada, como um capitão pirata clássico gritando "Arrr!"' },
    { value: 'heroi-anime', label: 'Herói de Anime', promptPrefix: 'com a voz de um herói de anime shonen, cheia de energia e determinação' },
    { value: 'princesa-magica', label: 'Garota Mágica', promptPrefix: 'com a voz doce e encantadora de uma garota mágica de anime' },
    { value: 'velho-mestre', label: 'Velho Mestre Sábio', promptPrefix: 'com a voz calma, rouca e sábia de um velho mestre de artes marciais' },
    { value: 'vilao-carismatico', label: 'Vilão Cartunesco', promptPrefix: 'com uma voz exagerada e maligna, como um vilão clássico de desenho animado' },
    { value: 'mascote-fofo', label: 'Mascote Fofo', promptPrefix: 'com uma voz extremamente aguda e fofa, como o mascote de um anime' },
    { value: 'tsundere', label: 'Personagem Tsundere', promptPrefix: 'com uma voz que alterna entre um tom irritado e um tom tímido e doce, como uma personagem tsundere de anime' },
];

export const PITCH_MAP: { [key: number]: { label: string; promptValue: string } } = {
  1: { label: 'Muito Baixo', promptValue: 'tom muito baixo' },
  2: { label: 'Baixo', promptValue: 'tom baixo' },
  3: { label: 'Normal', promptValue: '' },
  4: { label: 'Alto', promptValue: 'tom alto' },
  5: { label: 'Muito Alto', promptValue: 'tom muito alto' },
};

export const SPEED_MAP: { [key: number]: { label: string; promptValue: string } } = {
  1: { label: 'Muito Lenta', promptValue: 'fala muito lenta' },
  2: { label: 'Lenta', promptValue: 'fala lenta' },
  3: { label: 'Normal', promptValue: '' },
  4: { label: 'Rápida', promptValue: 'fala rápida' },
  5: { label: 'Muito Rápida', promptValue: 'fala muito rápida' },
};

export const STYLES: Option[] = [
    { value: 'neutro', label: 'Neutro' },
    { value: 'alegre', label: 'Alegre' },
    { value: 'triste', label: 'Triste' },
    { value: 'formal', label: 'Formal' },
    { value: 'irritado', label: 'Irritado' },
];

export const ACCENTS: Option[] = [
    { value: 'nenhum', label: 'Nenhum' },
    { value: 'brasileiro-carioca', label: 'Brasileiro (Carioca)' },
    { value: 'brasileiro-paulista', label: 'Brasileiro (Paulista)' },
    { value: 'brasileiro-mineiro', label: 'Brasileiro (Mineiro)' },
    { value: 'brasileiro-gaucho', label: 'Brasileiro (Gaúcho)' },
    { value: 'brasileiro-nordestino', label: 'Brasileiro (Nordestino)' },
    { value: 'portugues', label: 'Português (Portugal)' },
    { value: 'americano', label: 'Americano' },
    { value: 'britanico', label: 'Britânico' },
];
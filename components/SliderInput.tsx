
import React from 'react';

interface SliderInputProps {
  label: string;
  value: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  min: number;
  max: number;
  step: number;
  id: string;
  displayValue?: string;
}

const SliderInput: React.FC<SliderInputProps> = ({ label, value, onChange, min, max, step, id, displayValue }) => (
  <div className="flex flex-col space-y-2">
    <label htmlFor={id} className="block text-sm font-medium text-gray-300">
      {label} <span className="text-purple-400 font-semibold">{displayValue}</span>
    </label>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={onChange}
      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-thumb"
    />
  </div>
);

export default SliderInput;

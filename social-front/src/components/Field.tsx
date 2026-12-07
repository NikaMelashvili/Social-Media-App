import type { InputHTMLAttributes } from 'react';

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string };

const Field = ({ label, id, ...props }: FieldProps) => (
  <label className='field' htmlFor={id}>
    <span className='field-label'>{label}</span>
    <input id={id} className='input' {...props} />
  </label>
);

export default Field;

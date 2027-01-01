import { TIMEZONES } from '@ops/contracts';
import { fieldClass } from '../ui';

export const TimezoneSelect = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (timezone: string) => void;
}) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={fieldClass}
  >
    {TIMEZONES.map((t) => (
      <option key={t}>{t}</option>
    ))}
  </select>
);

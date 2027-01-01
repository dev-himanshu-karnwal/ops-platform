import Image from 'next/image';
import icon from '@/app/icon.svg';

export const Logo = () => (
  <span className="flex items-center gap-2 font-display text-base font-bold whitespace-nowrap">
    <Image src={icon} alt="DCT" className="h-7 w-auto shrink-0" />
    Ops Admin
  </span>
);

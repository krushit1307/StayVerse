import { FiWifi, FiCoffee, FiWind, FiTruck, FiTv, FiMonitor, FiThermometer, FiUmbrella } from 'react-icons/fi';
import { FaSwimmingPool, FaHotTub, FaDumbbell } from 'react-icons/fa';
import { MdOutlineLocalLaundryService, MdOutlinePets, MdOutlineFireplace, MdOutlineKitchen } from 'react-icons/md';
import type { ComponentType } from 'react';

export interface AmenityItem {
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

export const ALL_AMENITIES: AmenityItem[] = [
  { label: 'Fast Wifi',     icon: FiWifi },
  { label: 'Kitchen',       icon: FiCoffee },
  { label: 'AC',            icon: FiWind },
  { label: 'Free Parking',  icon: FiTruck },
  { label: 'Pool',          icon: FaSwimmingPool },
  { label: 'Gym',           icon: FaDumbbell },
  { label: 'TV',            icon: FiTv },
  { label: 'Washer',        icon: MdOutlineLocalLaundryService },
  { label: 'Heating',       icon: FiThermometer },
  { label: 'Workspace',     icon: FiMonitor },
  { label: 'Hot Tub',       icon: FaHotTub },
  { label: 'Fireplace',     icon: MdOutlineFireplace },
  { label: 'Beach Access',  icon: FiUmbrella },
  { label: 'Pets Allowed',  icon: MdOutlinePets },
  { label: 'Full Kitchen',  icon: MdOutlineKitchen },
];

/* Nombre de icono de NidU (los mismos ids del sprite antiguo, "i-…") → icono animado de Animate UI. */
import { ArrowRight } from './registry/arrow-right.tsx';
import { Bell } from './registry/bell.tsx';
import { Camera } from './registry/camera.tsx';
import { Check } from './registry/check.tsx';
import { ChevronLeft } from './registry/chevron-left.tsx';
import { ChevronRight } from './registry/chevron-right.tsx';
import { Clock } from './registry/clock.tsx';
import { Droplet } from './registry/droplet.tsx';
import { Eye } from './registry/eye.tsx';
import { EyeOff } from './registry/eye-off.tsx';
import { CreditCard } from './registry/credit-card.tsx';
import { CircleCheck } from './registry/circle-check.tsx';
import { Upload } from './registry/upload.tsx';
import { GraduationCap } from './registry/graduation-cap.tsx';
import { Heart } from './registry/heart.tsx';
import { House } from './registry/house.tsx';
import { List } from './registry/list.tsx';
import { Lock } from './registry/lock.tsx';
import { LogOut } from './registry/log-out.tsx';
import { Mail } from './registry/mail.tsx';
import { MapPin } from './registry/map-pin.tsx';
import { MessageSquare } from './registry/message-square.tsx';
import { Moon } from './registry/moon.tsx';
import { Pencil } from './registry/pencil.tsx';
import { Phone } from './registry/phone.tsx';
import { Plus } from './registry/plus.tsx';
import { Search } from './registry/search.tsx';
import { ShieldCheck } from './registry/shield-check.tsx';
import { SlidersHorizontal } from './registry/sliders-horizontal.tsx';
import { Snowflake } from './registry/snowflake.tsx';
import { Star } from './registry/star.tsx';
import { Sun } from './registry/sun.tsx';
import { Tag } from './registry/tag.tsx';
import { Trash2 } from './registry/trash-2.tsx';
import { TrendingUp } from './registry/trending-up.tsx';
import { User } from './registry/user.tsx';
import { Users } from './registry/users.tsx';
import { Wallet } from './registry/wallet.tsx';
import { Wifi } from './registry/wifi.tsx';
import { X } from './registry/x.tsx';
import { Zap } from './registry/zap.tsx';
import {
  ArrowLeftRight, Bath, BedDouble, Building, Bus, Car, Footprints, Columns, LayoutGrid, LinkIcon, MapIcon, Ruler, Sofa, Target, WashingMachine,
} from './custom.jsx';

export const ICONS = {
  'i-search': Search, 'i-sliders': SlidersHorizontal, 'i-pin': MapPin, 'i-home': House, 'i-heart': Heart,
  'i-bell': Bell, 'i-user': User, 'i-cap': GraduationCap, 'i-bus': Bus, 'i-walk': Footprints,
  'i-back': ChevronLeft, 'i-chev': ChevronRight, 'i-check': Check, 'i-x': X, 'i-shield': ShieldCheck,
  'i-wifi': Wifi, 'i-zap': Zap, 'i-drop': Droplet, 'i-sofa': Sofa, 'i-bed': BedDouble, 'i-bath': Bath,
  'i-ruler': Ruler, 'i-wash': WashingMachine, 'i-car': Car, 'i-snow': Snowflake, 'i-plus': Plus,
  'i-grid': LayoutGrid, 'i-msg': MessageSquare, 'i-eye': Eye, 'i-camera': Camera, 'i-star': Star,
  'i-phone': Phone, 'i-map': MapIcon, 'i-link': LinkIcon, 'i-cmp': Columns, 'i-tag': Tag, 'i-list': List, 'i-logout': LogOut,
  'i-swap': ArrowLeftRight, 'i-clock': Clock, 'i-trend': TrendingUp, 'i-target': Target, 'i-users': Users,
  'i-building': Building, 'i-edit': Pencil, 'i-trash': Trash2, 'i-lock': Lock, 'i-mail': Mail,
  'i-sun': Sun, 'i-moon': Moon, 'i-wallet': Wallet, 'i-arrow': ArrowRight,
  'i-eyeoff': EyeOff, 'i-card': CreditCard, 'i-ok': CircleCheck, 'i-upload': Upload,
};

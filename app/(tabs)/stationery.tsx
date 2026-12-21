import { TcListingScreen } from '@/components/catalog/TcListingScreen';

/** Stationery tab: only the "stationery" root category (web /stationery). */
export default function StationeryTab() {
  return <TcListingScreen rootSlug="stationery" cmsSlug="stationery" perPage={20} />;
}

import { TcListingScreen } from '@/components/catalog/TcListingScreen';
import { BOOK_SHOP } from '@/redux/slices/CatalogSlice';

export default function ShopScreen() {
  return <TcListingScreen rootSlug={BOOK_SHOP} cmsSlug="shop" />;
}

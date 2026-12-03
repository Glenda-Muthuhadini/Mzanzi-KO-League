import { useParams } from 'react-router-dom';
import FoundationPage from '../components/ui/FoundationPage';
import { PAYMENT_NOTICE } from '../features/payments/paymentRules';
export default function Payment() {
  const { id } = useParams();
  return <FoundationPage title="Payment submission" description={PAYMENT_NOTICE}><p className="small muted">Tournament reference: {id}</p></FoundationPage>;
}

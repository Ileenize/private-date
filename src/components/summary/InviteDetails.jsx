import { CalendarDays, Clock3, MapPin, UserRound } from 'lucide-react';
import { formatThaiDate } from '../../../shared/validation.js';

export default function InviteDetails({ invite }) {
  return (
    <dl className="invite-details">
      <div>
        <dt>
          <UserRound size={17} />
          คนที่อยากเจอ
        </dt>
        <dd>{invite.n}</dd>
      </div>
      <div>
        <dt>
          <CalendarDays size={17} />
          วันที่ของเรา
        </dt>
        <dd>{formatThaiDate(invite.d)}</dd>
      </div>
      <div>
        <dt>
          <Clock3 size={17} />
          เวลานัด
        </dt>
        <dd>
          {invite.t} น. <small>(เวลาไทย)</small>
        </dd>
      </div>
      <div className="wish-detail">
        <dt>
          <MapPin size={17} />
          สิ่งที่อยากทำด้วยกัน
        </dt>
        <dd>{invite.w}</dd>
      </div>
    </dl>
  );
}

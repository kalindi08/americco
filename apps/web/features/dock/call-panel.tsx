import { dockContacts } from "./config";
import { telHref } from "./contacts";

export function CallPanel() {
  return (
    <div className="dock-panel-copy">
      <p>
        These are published Americco telephone numbers. A call does not confirm
        a booking.
      </p>
      <ul className="dock-call-list">
        {dockContacts.phones.map((phone) => (
          <li key={phone.id}>
            <a href={telHref(phone.tel)}>
              <b>{phone.label}</b>
              <span>{phone.tel}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

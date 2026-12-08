import { requirePerm } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import SettingsForm from "./SettingsForm";

export const metadata = { title: "Church settings" };
export default async function Page() {
  await requirePerm("manageSettings");
  const s = await getSettings();
  return <div className="stack"><h1>Church settings</h1>
    <p className="muted">Customise this app for your church: name, logo, colours, services and bank details.</p>
    <SettingsForm s={s} /></div>;
}

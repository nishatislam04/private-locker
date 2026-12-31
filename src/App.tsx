import { createSignal } from "solid-js";
import LockScreen from "./components/lock-screen";

export default function App() {
  const [showLockScreen, setShowLockScreen] = createSignal(true);
  const [passwordInput, setPasswordInput] = createSignal("nishat");

  return (
    <LockScreen
      showLockScreen={showLockScreen()}
      setShowLockScreen={setShowLockScreen}
      passwordInput={passwordInput()}
      setPasswordInput={setPasswordInput}
    />
  );
}

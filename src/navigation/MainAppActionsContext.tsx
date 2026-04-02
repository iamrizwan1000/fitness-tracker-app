import React, { createContext, useContext } from 'react';

type Value = {
  onReplayWelcome: () => void;
};

const MainAppActionsContext = createContext<Value>({
  onReplayWelcome: () => {},
});

export function MainAppActionsProvider({
  onReplayWelcome,
  children,
}: {
  onReplayWelcome: () => void;
  children: React.ReactNode;
}) {
  const value = React.useMemo(() => ({ onReplayWelcome }), [onReplayWelcome]);
  return <MainAppActionsContext.Provider value={value}>{children}</MainAppActionsContext.Provider>;
}

export function useMainAppActions(): Value {
  return useContext(MainAppActionsContext);
}

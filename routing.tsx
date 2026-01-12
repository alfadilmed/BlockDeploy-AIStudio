import React, { useState, useEffect, useContext, createContext } from 'react';

interface RouterContextType {
    path: string;
    navigate: (path: string) => void;
}

const defaultContextValue: RouterContextType = {
    path: '/',
    navigate: () => console.warn('Navigate called outside of RouterProvider'),
};

const RouterContext = createContext<RouterContextType>(defaultContextValue);

const getCurrentPath = () => window.location.hash.substring(1) || '/';

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [path, setPath] = useState(getCurrentPath());

    const navigate = (newPath: string) => {
        window.location.hash = newPath;
    };

    useEffect(() => {
        const onHashChange = () => setPath(getCurrentPath());
        window.addEventListener('hashchange', onHashChange);
        // Set initial path correctly on load
        onHashChange();
        return () => window.removeEventListener('hashchange', onHashChange);
    }, []);

    return (
        <RouterContext.Provider value={{ path, navigate }}>
            {children}
        </RouterContext.Provider>
    );
};

export const useRouter = () => useContext(RouterContext);
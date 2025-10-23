import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({ user: null, token: null });
  const [loading, setLoading] = useState(true); // ✅ Add a loading state

  useEffect(() => {
    try {
      const data = localStorage.getItem('userInfo');
      if (data) {
        const parsedData = JSON.parse(data);
        setAuth({
          user: { 
            _id: parsedData._id,
            username: parsedData.username,
            email: parsedData.email,
            role: parsedData.role 
          },
          token: parsedData.token,
        });
      }
    } catch (error) {
      console.error("Failed to parse user info from localStorage", error);
    } finally {
      setLoading(false); // ✅ Stop loading after checking
    }
  }, []);

  const login = (userData) => {
    setAuth({
      user: { 
        _id: userData._id,
        username: userData.username,
        email: userData.email,
        role: userData.role 
      },
      token: userData.token,
    });
    localStorage.setItem('userInfo', JSON.stringify(userData));
  };

  const logout = () => {
    setAuth({ user: null, token: null });
    localStorage.removeItem('userInfo');
  };

  // Pass the loading state in the value
  return (
    <AuthContext.Provider value={{ auth, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
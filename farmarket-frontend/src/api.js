import axios from 'axios';

const USER_API    = 'http://localhost:4000/users';
const PRODUCE_API = 'http://localhost:4000/produce';

// ✅ Helper to get Authorization header with token
const getAuthHeader = () => {
  const token = localStorage.getItem("accessToken");
  return token ? {Authorization: `Bearer ${token}`} : {};
};

// REGISTER
export const registerUser = async (data) => {
  try {
    const res = await axios.post(`${USER_API}/register`, data);
    return res.data;
  } catch (err) {
    throw err.response?.data || err;
  }
};

// LOGIN
export const loginUser = async (identifier, password) => {
  try {
    const res = await axios.post(`${USER_API}/login`, {identifier, password});

    localStorage.setItem("accessToken", res.data.token);
    localStorage.setItem("role", res.data.user.role);
    localStorage.setItem("isApproved", res.data.user.isApproved);
    localStorage.setItem('userID', res.data.user._id);

    return res.data;
  } catch (err) {
    throw err.response?.data || err;
  }
};

// PROFILE
export const profileUser = async () => {
  try {
    const res = await axios.get(`${USER_API}/profile`, { headers: getAuthHeader() });
    return res.data;
  } catch (err) {
    return { error: err.response?.data?.error || "Failed to fetch profile!" };
  }
};

// APPLY FARMER 
export const applyFarmer = async (data) => {
  try {
    const res = await axios.post(`${USER_API}/apply-farmer`, data, {
      headers: {...getAuthHeader(),
        "Content-Type": "application/json",
      },
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || err;
  }
};

// VIEW PRODUCE
export const viewProduce = async () => {
  try {
    const res = await axios.get(`${PRODUCE_API}/`, {
      headers: getAuthHeader(),
    });
    return res.data
  } catch (err) {
    return { error: err.response?.data?.error || "Failed to load produce." };
  }
}

// SEARCH PRODUCE
export const searchProduce = async (query) => {
  try {
    const res = await axios.get(`${PRODUCE_API}/search?query=${query}`, {
      headers: getAuthHeader(),
    });
    return res.data;
  } catch (err) {
    return { error: err.response?.data?.error || "Search failed." };
  }
};

// ADD PRODUCE (FARMER ONLY)
export const addProduce = async (data) => {
  try {
    const res = await axios.post(`${PRODUCE_API}/`, data, {
      headers: {...getAuthHeader(),
        'Content-Type': 'application/json',
      },
    });
    return res.data;
  } catch (err) {
    return {error: err.response?.data?.error || 'Failed to add produce.'};
  }
};

// UPDATE PRODUCE
export const updateProduce = async (id, data) => {
    try {
      const res = await axios.put(`${PRODUCE_API}/${id}`, data, {
        headers: {...getAuthHeader(),
          'Content-Type': 'application/json',
        },
      });
      return res.data
    } catch (err) {
      return {error: err.response?.data?.error || 'Failed to update produce.'}
    }
};

// DELETE PRODUCE
export const deleteProduce = async (id, data) => {
  try {
    const res = await axios.delete(`${PRODUCE_API}/${id}`, data, {
      headers: {...getAuthHeader(),
        'Content-Type': 'application/json'
      },
    });
    return res.data
  } catch (err) {
    return {error: err.response?.data?.error || 'Failed to delete produce.'}
  }
}

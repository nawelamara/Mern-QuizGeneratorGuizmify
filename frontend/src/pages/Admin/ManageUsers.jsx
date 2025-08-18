import { useEffect, useState } from "react";
import { FiSearch as Search, FiUser as User, FiMail as Mail, FiShield as Shield, FiTrash2 as Trash2, FiPlus as Plus, FiEdit as Edit } from "react-icons/fi";
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'user' });
  const [editUser, setEditUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const token = localStorage.getItem("token");

  const fetchUsers = async () => {
    try {
      const res = await fetch(`http://localhost:7777/users?page=${currentPage}&limit=${itemsPerPage}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch users.");
      const data = await res.json();
      console.log('Fetched users response:', data);
      setUsers(data.data.users);
      setTotalPages(data.pages); // Use backend's total pages
    } catch (error) {
      console.error("Failed to fetch users:", error);
      setError(error.message);
    }
  };

  const deleteUser = async (userId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this user?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://localhost:7777/users/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setUsers(users.filter((user) => user._id !== userId));
        const remainingUsers = users.filter(user => user._id !== userId).length;
        const newTotalPages = Math.ceil(remainingUsers / itemsPerPage);
        if (currentPage > newTotalPages && newTotalPages > 0) {
          setCurrentPage(newTotalPages);
          fetchUsers(); // Fetch the new page
        }
        alert("User deleted successfully.");
      } else {
        alert("Failed to delete user.");
      }
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const promoteUser = async (userId) => {
    try {
      const res = await fetch(`http://localhost:7777/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: "admin" }),
      });

      if (res.ok) {
        setUsers(users.map((user) =>
          user._id === userId ? { ...user, role: "admin" } : user
        ));
        alert("User promoted to admin successfully.");
      } else {
        alert("Failed to promote user.");
      }
    } catch (error) {
      console.error("Error promoting user:", error);
    }
  };

  const addUser = async (e) => {
    e.preventDefault();
    console.log("Submitting new user:", newUser);
    try {
      const res = await fetch("http://localhost:7777/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newUser),
      });

      const responseBody = await res.text();
      console.log("Add user response:", {
        status: res.status,
        statusText: res.statusText,
        body: responseBody,
      });

      if (res.ok) {
        let data;
        try {
          data = JSON.parse(responseBody);
        } catch (parseError) {
          console.error("Failed to parse success response:", parseError);
          throw new Error("Invalid response format from server");
        }
        setUsers([...users, data.data.user]);
        setShowAddUser(false);
        setNewUser({ name: '', email: '', password: '', role: 'user' });
        fetchUsers(); // Refresh the list with correct pagination
        alert("User added successfully.");
      } else {
        let errorData;
        try {
          errorData = JSON.parse(responseBody);
          if (errorData.message && typeof errorData.message === "object" && errorData.message.errors) {
            errorData = { message: Object.values(errorData.message.errors)
              .map(err => err.message)
              .join(", ") };
          }
        } catch (parseError) {
          console.error("Failed to parse error response:", parseError);
          throw new Error(`Server error: ${responseBody}`);
        }
        const errorMessage = errorData.message || errorData.error || "Unknown error";
        alert(`Failed to add user: ${errorMessage}`);
      }
    } catch (err) {
      console.error("Error adding user:", err);
      alert(`Error adding user: ${err.message}`);
    }
  };

  const updateUser = async (e) => {
    e.preventDefault();
    if (!editUser) return;

    const updatePayload = {
      name: editUser.name,
      email: editUser.email,
      role: editUser.role,
    };

    if (editUser.password && editUser.password.trim() !== '') {
      updatePayload.password = editUser.password;
    }

    console.log("Updating user with payload:", updatePayload);
    try {
      const res = await fetch(`http://localhost:7777/users/${editUser._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatePayload),
      });

      const responseBody = await res.text();
      console.log("Update user response:", {
        status: res.status,
        statusText: res.statusText,
        body: responseBody,
      });

      if (res.ok) {
        let data;
        try {
          data = JSON.parse(responseBody);
        } catch (parseError) {
          console.error("Failed to parse success response:", parseError);
          throw new Error("Invalid response format from server");
        }
        setUsers(users.map((user) =>
          user._id === editUser._id ? data.data.updatedUser : user
        ));
        setShowEditUser(false);
        setEditUser(null);
        fetchUsers(); // Refresh the list with correct pagination
        alert("User updated successfully.");
      } else {
        let errorData;
        try {
          errorData = JSON.parse(responseBody);
          if (errorData.message && typeof errorData.message === "object" && errorData.message.errors) {
            errorData = { message: Object.values(errorData.message.errors)
              .map(err => err.message)
              .join(", ") };
          }
        } catch (parseError) {
          console.error("Failed to parse error response:", parseError);
          throw new Error(`Server error: ${responseBody}`);
        }
        const errorMessage = errorData.message || errorData.error || "Unknown error";
        alert(`Failed to update user: ${errorMessage}`);
      }
    } catch (err) {
      console.error("Error updating user:", err);
      alert(`Error updating user: ${err.message}`);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage]);

  const filteredUsers = users.filter(user =>
    (user.name || user.username)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Use backend-paginated users directly, no need to slice
  const currentUsers = filteredUsers;

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    fetchUsers(); // Fetch the new page
  };
  const nextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
    fetchUsers(); // Fetch the new page
  };
  const prevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
    fetchUsers(); // Fetch the new page
  };

  return (
    <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-3">Manage Users 👤</h1>
        <p className="text-gray-400">Review, filter and manage platform users</p>
      </div>

      {/* Search and New Button */}
      <div className="flex items-center mb-6 space-x-4">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on search
              fetchUsers(); // Fetch with new search term
            }}
            className="w-full p-3 pl-10 pr-4 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        </div>
        <button
          onClick={() => setShowAddUser(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium btn-hover-effect"
        >
          <Plus size={18} />
          New
        </button>
      </div>

      {error && <p className="text-red-500 text-center mb-4">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.isArray(currentUsers) && currentUsers.length > 0 ? (
          currentUsers.map((user) => (
            <div
              key={user._id}
              className="bg-space-800 p-6 rounded-2xl border-2 border-space-700 hover:shadow-lg transition-all duration-300"
            >
              <h2 className="text-xl font-bold text-cosmic-purple truncate flex items-center gap-2 mb-2">
                <User size={20} />{user.name || user.username}
              </h2>
              <p className="text-gray-400 flex items-center gap-2 mb-4">
                <Mail size={16} />{user.email}
              </p>
              <p className="text-sm text-gray-300 flex items-center gap-2 mb-4">
                <Shield size={16} className="text-stellar-blue" />
                Role: {user.role}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => deleteUser(user._id)}
                  className="w-full flex justify-center items-center gap-2 bg-red-600/20 text-red-400 py-2 rounded-md hover:bg-red-600/30 transition"
                >
                  <Trash2 size={16} />Delete User
                </button>
                <button
                  onClick={() => {
                    setEditUser({ ...user, password: '' });
                    setShowEditUser(true);
                  }}
                  className="w-full flex justify-center items-center gap-2 bg-blue-600/20 text-blue-400 py-2 rounded-md hover:bg-blue-600/30 transition"
                >
                  <Edit size={16} />Edit User
                </button>
                {user.role !== "admin" && (
                  <button
                    onClick={() => promoteUser(user._id)}
                    className="w-full flex justify-center items-center gap-2 bg-yellow-500/20 text-yellow-400 py-2 rounded-md hover:bg-yellow-500/30 transition"
                  >
                    Promote
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-3 text-center text-gray-400">
            {error ? "Failed to load users." : "No users found."}
          </p>
        )}
      </div>

      {/* Pagination Controls */}
      {users.length > 0 && (
        <div className="flex justify-center items-center mt-8 space-x-4">
          <button
            onClick={prevPage}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-space-600 rounded-md hover:bg-space-500 transition text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <ChevronLeft size={18} className="mr-2" /> Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
            <button
              key={number}
              onClick={() => paginate(number)}
              className={`px-4 py-2 rounded-md transition ${
                currentPage === number
                  ? 'bg-cosmic-purple text-white'
                  : 'bg-space-700 text-gray-300 hover:bg-space-600'
              }`}
            >
              {number}
            </button>
          ))}
          <button
            onClick={nextPage}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-space-600 rounded-md hover:bg-space-500 transition text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            Next <ChevronRight size={18} className="ml-2" />
          </button>
          <span className="text-gray-400">
            Page {currentPage} of {totalPages}
          </span>
        </div>
      )}

      {/* Add User Form Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-space-800 p-6 rounded-2xl border-2 border-space-700 w-full max-w-md">
            <h2 className="text-2xl font-bold text-cosmic-purple mb-4 flex items-center gap-2">
              <Plus size={20} />Add New User
            </h2>
            <form onSubmit={addUser} className="space-y-4">
              <div>
                <label className="block text-gray-400 mb-1">Name</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full p-3 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
                  placeholder="Enter name"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Email</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full p-3 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
                  placeholder="Enter email"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Password</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full p-3 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
                  placeholder="Enter password"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Role</label>
                <div className="flex space-x-6">
                  {['user', 'teacher', 'admin'].map((role) => (
                    <label key={role} className="flex items-center text-white">
                      <input
                        type="radio"
                        value={role}
                        checked={newUser.role === role}
                        onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                        className="mr-2 accent-cosmic-purple"
                      />
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddUser(false)}
                  className="px-4 py-2 bg-red-600/20 text-red-400 rounded-md hover:bg-red-600/30 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium btn-hover-effect"
                >
                  Add User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Form Modal */}
      {showEditUser && editUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-space-800 p-6 rounded-2xl border-2 border-space-700 w-full max-w-md">
            <h2 className="text-2xl font-bold text-cosmic-purple mb-4 flex items-center gap-2">
              <Edit size={20} />Edit User
            </h2>
            <form onSubmit={updateUser} className="space-y-4">
              <div>
                <label className="block text-gray-400 mb-1">Name</label>
                <input
                  type="text"
                  value={editUser.name}
                  onChange={e => setEditUser({ ...editUser, name: e.target.value })}
                  className="w-full p-3 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
                  placeholder="Enter name"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Email</label>
                <input
                  type="email"
                  value={editUser.email}
                  onChange={e => setEditUser({ ...editUser, email: e.target.value })}
                  className="w-full p-3 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
                  placeholder="Enter email"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Password (leave blank to keep unchanged)</label>
                <input
                  type="password"
                  value={editUser.password}
                  onChange={e => setEditUser({ ...editUser, password: e.target.value })}
                  className="w-full p-3 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">Role</label>
                <div className="flex space-x-6">
                  {['user', 'teacher', 'admin'].map((role) => (
                    <label key={role} className="flex items-center text-white">
                      <input
                        type="radio"
                        value={role}
                        checked={editUser.role === role}
                        onChange={e => setEditUser({ ...editUser, role: e.target.value })}
                        className="mr-2 accent-cosmic-purple"
                      />
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditUser(false);
                    setEditUser(null);
                  }}
                  className="px-4 py-2 bg-red-600/20 text-red-400 rounded-md hover:bg-red-600/30 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium btn-hover-effect"
                >
                  Update User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
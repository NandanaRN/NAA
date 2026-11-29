const API_URL = import.meta.env.VITE_API_URL || "/api";

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem("adminToken");
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Request failed" }));
      throw new Error(error.message);
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string) {
    const data = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    this.token = data.token;
    localStorage.setItem("adminToken", data.token);
    return data;
  }

  async verifyToken() {
    try {
      return await this.request("/auth/verify", { method: "POST" });
    } catch {
      this.logout();
      return { valid: false };
    }
  }

  logout() {
    this.token = null;
    localStorage.removeItem("adminToken");
  }

  // Upload image
  async uploadImage(file: File) {
    const formData = new FormData();
    formData.append("image", file);

    const headers: HeadersInit = {};
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}/upload`, {
      method: "POST",
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Upload failed" }));
      throw new Error(error.message);
    }

    return response.json();
  }

  // Blogs
  async getBlogs() {
    return this.request("/blogs");
  }

  async createBlog(blog: Record<string, unknown>) {
    return this.request("/blogs", {
      method: "POST",
      body: JSON.stringify(blog),
    });
  }

  async updateBlog(id: string, blog: Record<string, unknown>) {
    return this.request(`/blogs/${id}`, {
      method: "PUT",
      body: JSON.stringify(blog),
    });
  }

  async deleteBlog(id: string) {
    return this.request(`/blogs/${id}`, { method: "DELETE" });
  }

  // Reviews
  async getReviews() {
    return this.request("/reviews");
  }

  async createReview(review: Record<string, unknown>) {
    return this.request("/reviews", {
      method: "POST",
      body: JSON.stringify(review),
    });
  }

  async updateReview(id: string, review: Record<string, unknown>) {
    return this.request(`/reviews/${id}`, {
      method: "PUT",
      body: JSON.stringify(review),
    });
  }

  async deleteReview(id: string) {
    return this.request(`/reviews/${id}`, { method: "DELETE" });
  }
}

export const apiService = new ApiService();

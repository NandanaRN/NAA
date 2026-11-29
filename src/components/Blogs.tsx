import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Calendar, Trash2, Edit, Plus, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  images: string[];
}

const BlogCard = ({
  post,
  isAdmin,
  onEdit,
  onDelete,
}: {
  post: BlogPost;
  isAdmin: boolean;
  onEdit: (post: BlogPost) => void;
  onDelete: (id: string) => void;
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % post.images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [post.images.length]);

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow relative">
      {isAdmin && (
        <div className="absolute top-2 right-2 z-10 flex gap-2">
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8"
            onClick={() => onEdit(post)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            className="h-8 w-8"
            onClick={() => onDelete(post.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
      <div className="aspect-[3/2] overflow-hidden relative">
        {post.images.map((image, index) => (
          <img
            key={index}
            src={image}
            alt={`${post.title} - Image ${index + 1}`}
            className={`w-full h-full object-cover absolute top-0 left-0 transition-opacity duration-500 ${
              index === currentImageIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
          {post.images.map((_, index) => (
            <div
              key={index}
              className={`h-1.5 rounded-full transition-all ${
                index === currentImageIndex
                  ? "w-6 bg-primary"
                  : "w-1.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>
      <CardHeader>
        <CardTitle className="text-lg">{post.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{post.excerpt}</p>
      </CardContent>
      <CardFooter className="flex items-center gap-2 text-xs text-muted-foreground">
        <Calendar className="h-3 w-3" />
        <span>{post.date}</span>
      </CardFooter>
    </Card>
  );
};

const Blogs = ({ isAdmin = false }: { isAdmin?: boolean }) => {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    date: "",
    images: [""],
  });
  const [uploadingImages, setUploadingImages] = useState<boolean[]>([false]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Load blogs from Supabase
  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    try {
      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBlogPosts(data || []);
    } catch (error) {
      console.error("Error loading blogs:", error);
      toast({
        title: "Error",
        description: "Failed to load blogs",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingPost(null);
    setFormData({
      title: "",
      excerpt: "",
      date: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      images: [""],
    });
    setUploadingImages([false]);
    setShowDialog(true);
  };

  const handleEdit = (post: BlogPost) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      excerpt: post.excerpt,
      date: post.date,
      images: [...post.images],
    });
    setUploadingImages(new Array(post.images.length).fill(false));
    setShowDialog(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog?")) return;

    try {
      // Find the blog to get image URLs
      const blogToDelete = blogPosts.find((p) => p.id === id);

      // Delete images from storage first
      if (blogToDelete?.images && blogToDelete.images.length > 0) {
        for (const imageUrl of blogToDelete.images) {
          // Extract file path from URL
          const urlParts = imageUrl.split("/blog-images/");
          if (urlParts.length > 1) {
            const filePath = urlParts[1];
            await supabase.storage.from("blog-images").remove([filePath]);
          }
        }
      }

      // Delete blog from database
      const { error } = await supabase.from("blogs").delete().eq("id", id);

      if (error) throw error;

      setBlogPosts(blogPosts.filter((p) => p.id !== id));
      toast({
        title: "Success",
        description: "Blog and images deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete blog",
        variant: "destructive",
      });
    }
  };

  const handleImageUpload = async (index: number, file: File) => {
    try {
      const newUploadingImages = [...uploadingImages];
      newUploadingImages[index] = true;
      setUploadingImages(newUploadingImages);

      // Check file size (max 20MB)
      const MAX_SIZE = 20 * 1024 * 1024; // 20MB
      if (file.size > MAX_SIZE) {
        toast({
          title: "Error",
          description: `Image is too large (${(file.size / 1024 / 1024).toFixed(
            1
          )}MB). Please use an image under 20MB.`,
          variant: "destructive",
        });
        return;
      }

      // Upload to Supabase Storage
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("blog-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        throw uploadError;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("blog-images").getPublicUrl(filePath);

      console.log("Image uploaded to:", publicUrl);

      const newImages = [...formData.images];
      newImages[index] = publicUrl;
      setFormData({ ...formData, images: newImages });

      toast({
        title: "Success",
        description: "Image uploaded successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      const newUploadingImages = [...uploadingImages];
      newUploadingImages[index] = false;
      setUploadingImages(newUploadingImages);
    }
  };

  const handleRemoveImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    const newUploadingImages = uploadingImages.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      images: newImages.length > 0 ? newImages : [""],
    });
    setUploadingImages(
      newUploadingImages.length > 0 ? newUploadingImages : [false]
    );
  };

  const handleAddImageSlot = () => {
    if (formData.images.length < 10) {
      setFormData({ ...formData, images: [...formData.images, ""] });
      setUploadingImages([...uploadingImages, false]);
    }
  };

  const handleSave = async () => {
    const validImages = formData.images.filter((img) => img.trim() !== "");
    if (validImages.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one image",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingPost) {
        // Update existing blog
        const { error } = await supabase
          .from("blogs")
          .update({
            title: formData.title,
            excerpt: formData.excerpt,
            date: formData.date,
            images: validImages,
          })
          .eq("id", editingPost.id);

        if (error) throw error;

        setBlogPosts(
          blogPosts.map((p) =>
            p.id === editingPost.id
              ? { ...editingPost, ...formData, images: validImages }
              : p
          )
        );
        toast({
          title: "Success",
          description: "Blog updated successfully",
        });
      } else {
        // Create new blog
        const { data, error } = await supabase
          .from("blogs")
          .insert({
            title: formData.title,
            excerpt: formData.excerpt,
            date: formData.date,
            images: validImages,
          })
          .select()
          .single();

        if (error) throw error;

        setBlogPosts([data, ...blogPosts]);
        toast({
          title: "Success",
          description: "Blog created successfully",
        });
      }
      setShowDialog(false);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to save blog",
        variant: "destructive",
      });
    }
  };

  return (
    <section id="blogs" className="py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <h2 className="text-4xl font-bold">Latest Updates</h2>
            {isAdmin && (
              <Button onClick={handleAdd} size="icon" variant="outline">
                <Plus className="h-5 w-5" />
              </Button>
            )}
          </div>
          <p className="text-muted-foreground">
            Insights and stories from the world of dance and music
          </p>
        </div>
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading blogs...</p>
          </div>
        ) : blogPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No blogs yet. {isAdmin && "Click + to add one!"}
            </p>
          </div>
        ) : (
          <div className="relative -mx-4 px-4">
            <div className="overflow-x-auto overflow-y-hidden pb-6 hide-scrollbar">
              <div className="flex gap-6 w-max">
                {blogPosts.map((post) => (
                  <div key={post.id} className="w-96 flex-shrink-0">
                    <BlogCard
                      post={post}
                      isAdmin={isAdmin}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPost ? "Edit Blog" : "Add New Blog"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="excerpt">Excerpt</Label>
                <Textarea
                  id="excerpt"
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData({ ...formData, excerpt: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Images (at least 1 required, max 10)</Label>
                <div className="space-y-3 mt-2">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      {img ? (
                        <div className="flex-1 flex items-center gap-2 p-2 border rounded">
                          <img
                            src={img}
                            alt={`Preview ${idx + 1}`}
                            className="h-16 w-16 object-cover rounded"
                          />
                          <span className="text-sm text-muted-foreground flex-1 truncate">
                            {img}
                          </span>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleRemoveImage(idx)}
                            className="h-8 w-8"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex-1">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageUpload(idx, file);
                            }}
                            disabled={uploadingImages[idx]}
                            className="cursor-pointer"
                          />
                        </div>
                      )}
                      {uploadingImages[idx] && (
                        <span className="text-sm text-muted-foreground">
                          Uploading...
                        </span>
                      )}
                    </div>
                  ))}
                  {formData.images.length < 10 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddImageSlot}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Another Image ({formData.images.length}/10)
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSave} className="flex-1">
                  {editingPost ? "Update" : "Add"} Blog
                </Button>
                <Button
                  onClick={() => setShowDialog(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
};

export default Blogs;

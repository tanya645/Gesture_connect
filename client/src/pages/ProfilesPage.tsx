import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Header } from "@/components/Header";
import { ProfileCard } from "@/components/ProfileCard";
import { GestureCard } from "@/components/GestureCard";
import { Plus, Loader2, Settings as SettingsIcon } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { avatarColors, type AvatarColor } from "@/lib/colors";
import type { Profile, InsertProfile, Gesture } from "@shared/schema";

export default function ProfilesPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileColor, setNewProfileColor] = useState<AvatarColor>("purple");
  const [newProfileSensitivity, setNewProfileSensitivity] = useState([70]);

  const { data: profiles = [], isLoading } = useQuery<Profile[]>({
    queryKey: ["/api/profiles"],
  });

  const { data: gestures = [] } = useQuery<Gesture[]>({
    queryKey: ["/api/gestures", selectedProfile?.id],
    enabled: !!selectedProfile,
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertProfile) => {
      return await apiRequest("POST", "/api/profiles", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profiles"] });
      setShowCreateDialog(false);
      setNewProfileName("");
      setNewProfileColor("purple");
      setNewProfileSensitivity([70]);
      toast({
        title: "Profile created!",
        description: "The profile has been created successfully.",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<InsertProfile> }) => {
      return await apiRequest("PATCH", `/api/profiles/${data.id}`, data.updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profiles"] });
      setShowEditDialog(false);
      setSelectedProfile(null);
      toast({
        title: "Profile updated!",
        description: "The profile has been updated successfully.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/profiles/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profiles"] });
      setShowDeleteDialog(false);
      setSelectedProfile(null);
      toast({
        title: "Profile deleted",
        description: "The profile has been deleted successfully.",
      });
    },
  });

  const deleteGestureMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/gestures/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gestures"] });
      toast({
        title: "Gesture deleted",
        description: "The gesture has been deleted successfully.",
      });
    },
  });

  const handleCreate = () => {
    if (!newProfileName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for the profile.",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      name: newProfileName.trim(),
      avatarColor: newProfileColor,
      sensitivity: newProfileSensitivity[0] / 100,
    });
  };

  const handleEdit = (profile: Profile) => {
    setSelectedProfile(profile);
    setNewProfileName(profile.name);
    setNewProfileColor(profile.avatarColor as AvatarColor);
    setNewProfileSensitivity([Math.round(profile.sensitivity * 100)]);
    setShowEditDialog(true);
  };

  const handleUpdate = () => {
    if (!selectedProfile || !newProfileName.trim()) return;

    updateMutation.mutate({
      id: selectedProfile.id,
      updates: {
        name: newProfileName.trim(),
        avatarColor: newProfileColor,
        sensitivity: newProfileSensitivity[0] / 100,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-6 md:py-8 max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl md:text-5xl font-bold">Profiles</h1>
          <Button
            size="lg"
            onClick={() => setShowCreateDialog(true)}
            className="gap-2 min-h-14 px-6 text-lg"
            data-testid="button-create-profile"
          >
            <Plus className="w-5 h-5" />
            Create Profile
          </Button>
        </div>

        {profiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {profiles.map((profile) => (
              <div key={profile.id}>
                <ProfileCard
                  profile={profile}
                  onSelect={(p) => setLocation(`/communicate/${p.id}`)}
                  onEdit={handleEdit}
                  onDelete={(p) => {
                    setSelectedProfile(p);
                    setShowDeleteDialog(true);
                  }}
                />
                
                {/* Show gestures for this profile */}
                {selectedProfile?.id === profile.id && gestures.length > 0 && (
                  <Card className="mt-4 p-4">
                    <h3 className="font-semibold mb-3">Custom Gestures</h3>
                    <div className="space-y-2">
                      {gestures.map((gesture) => (
                        <GestureCard
                          key={gesture.id}
                          gesture={gesture}
                          onDelete={(g) => deleteGestureMutation.mutate(g.id)}
                        />
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">👤</div>
            <h2 className="text-2xl font-semibold mb-2">No profiles yet</h2>
            <p className="text-muted-foreground mb-6">Create your first profile to get started</p>
            <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-first">
              <Plus className="w-4 h-4 mr-2" />
              Create Profile
            </Button>
          </Card>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent data-testid="dialog-create-profile">
          <DialogHeader>
            <DialogTitle className="text-2xl">Create New Profile</DialogTitle>
            <DialogDescription>
              Set up a profile for gesture communication
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder="Enter name"
                className="mt-2"
                data-testid="input-profile-name"
              />
            </div>

            <div>
              <Label>Avatar Color</Label>
              <div className="grid grid-cols-4 gap-2 mt-2">
                {Object.keys(avatarColors).map((color) => (
                  <Button
                    key={color}
                    variant={newProfileColor === color ? "default" : "outline"}
                    className={`h-12 bg-gradient-to-br ${avatarColors[color as AvatarColor]}`}
                    onClick={() => setNewProfileColor(color as AvatarColor)}
                    data-testid={`button-color-${color}`}
                  >
                    <span className="sr-only">{color}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label>Gesture Sensitivity: {newProfileSensitivity[0]}%</Label>
              <Slider
                value={newProfileSensitivity}
                onValueChange={setNewProfileSensitivity}
                min={50}
                max={95}
                step={5}
                className="mt-2"
                data-testid="slider-sensitivity"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-save-profile">
              {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent data-testid="dialog-edit-profile">
          <DialogHeader>
            <DialogTitle className="text-2xl">Edit Profile</DialogTitle>
            <DialogDescription>
              Update profile settings
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                className="mt-2"
                data-testid="input-edit-name"
              />
            </div>

            <div>
              <Label>Avatar Color</Label>
              <div className="grid grid-cols-4 gap-2 mt-2">
                {Object.keys(avatarColors).map((color) => (
                  <Button
                    key={color}
                    variant={newProfileColor === color ? "default" : "outline"}
                    className={`h-12 bg-gradient-to-br ${avatarColors[color as AvatarColor]}`}
                    onClick={() => setNewProfileColor(color as AvatarColor)}
                    data-testid={`button-edit-color-${color}`}
                  >
                    <span className="sr-only">{color}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label>Gesture Sensitivity: {newProfileSensitivity[0]}%</Label>
              <Slider
                value={newProfileSensitivity}
                onValueChange={setNewProfileSensitivity}
                min={50}
                max={95}
                step={5}
                className="mt-2"
                data-testid="slider-edit-sensitivity"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending} data-testid="button-update-profile">
              {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent data-testid="dialog-delete-profile">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Profile?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{selectedProfile?.name}" and all associated gestures and logs.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedProfile && deleteMutation.mutate(selectedProfile.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

"use client";

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

interface UserNameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNameSubmit: (name: string) => void;
}

export function UserNameDialog({ open, onOpenChange, onNameSubmit }: UserNameDialogProps) {
  const [name, setName] = useState('');
  const { auth, user, isUserLoading } = useFirebase();

  useEffect(() => {
    if (open && !user && !isUserLoading) {
      if (auth) {
        initiateAnonymousSignIn(auth);
      }
    }
  }, [open, user, isUserLoading, auth]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onNameSubmit(name.trim());
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-card">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Welcome to Weather Now!</DialogTitle>
            <DialogDescription>Please enter your name to continue.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Input
              id="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              aria-label="Your name"
            />
          </div>
          <DialogFooter>
            <Button type="submit" className="bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isUserLoading || !user}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

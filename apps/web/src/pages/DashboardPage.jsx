
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import Header from '@/components/Header.jsx';
import AddKeyForm from '@/components/AddKeyForm.jsx';
import KeyCard from '@/components/KeyCard.jsx';
import DeleteConfirmation from '@/components/DeleteConfirmation.jsx';

const DashboardPage = () => {
  const { currentUser } = useAuth();
  const [keys, setKeys] = useState([]);
  const [filteredKeys, setFilteredKeys] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [keyToDelete, setKeyToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchKeys = async () => {
    try {
      setLoading(true);
      const records = await pb.collection('keys').getFullList({
        filter: `user_id="${currentUser.id}"`,
        sort: '-created',
        $autoCancel: false
      });
      setKeys(records);
      setFilteredKeys(records);
    } catch (error) {
      console.error('Error fetching keys:', error);
      toast.error('Failed to load API keys');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, [currentUser]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredKeys(keys);
    } else {
      const filtered = keys.filter(key =>
        key.key_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredKeys(filtered);
    }
  }, [searchQuery, keys]);

  const handleDeleteClick = (key) => {
    setKeyToDelete(key);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!keyToDelete) return;

    setDeleteLoading(true);
    try {
      await pb.collection('keys').delete(keyToDelete.id, { $autoCancel: false });
      toast.success('API key deleted');
      setDeleteDialogOpen(false);
      setKeyToDelete(null);
      fetchKeys();
    } catch (error) {
      console.error('Error deleting key:', error);
      toast.error('Failed to delete API key');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Dashboard - API Key Manager</title>
        <meta name="description" content="Manage your API keys securely in one place" />
      </Helmet>
      <Header />
      
      <div className="min-h-[calc(100vh-4rem)] bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 leading-tight" style={{ letterSpacing: '-0.02em' }}>
              Welcome back, {currentUser?.name || 'User'}
            </h1>
            <p className="text-muted-foreground">Manage your API keys securely</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <AddKeyForm onKeyAdded={fetchKeys} />
            </div>

            <div className="lg:col-span-2">
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search keys by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 text-foreground"
                  />
                </div>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-muted rounded-xl animate-pulse"></div>
                  ))}
                </div>
              ) : filteredKeys.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery ? 'No keys found' : 'No API keys yet'}
                  </h3>
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? 'Try a different search term'
                      : 'Add your first API key to get started'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredKeys.map((key) => (
                    <KeyCard key={key.id} keyItem={key} onDelete={handleDeleteClick} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <DeleteConfirmation
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        keyItem={keyToDelete}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
      />
    </>
  );
};

export default DashboardPage;

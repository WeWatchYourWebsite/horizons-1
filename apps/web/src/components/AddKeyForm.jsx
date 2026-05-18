
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';

const AddKeyForm = ({ onKeyAdded }) => {
  const { currentUser } = useAuth();
  const [keyName, setKeyName] = useState('');
  const [keyValue, setKeyValue] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!keyName.trim() || !keyValue.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      await pb.collection('keys').create({
        key_name: keyName,
        key_value: keyValue,
        user_id: currentUser.id
      }, { $autoCancel: false });

      toast.success('API key added successfully');
      setKeyName('');
      setKeyValue('');
      onKeyAdded();
    } catch (error) {
      console.error('Error adding key:', error);
      toast.error('Failed to add API key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add new API key
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="keyName">Key name</Label>
            <Input
              id="keyName"
              type="text"
              placeholder="e.g., OpenAI API Key"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              required
              className="text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="keyValue">Key value</Label>
            <Textarea
              id="keyValue"
              placeholder="Paste your API key here"
              value={keyValue}
              onChange={(e) => setKeyValue(e.target.value)}
              required
              rows={3}
              className="font-mono text-sm text-foreground"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full transition-all duration-200 active:scale-[0.98]"
          >
            {loading ? 'Adding...' : 'Add API key'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddKeyForm;

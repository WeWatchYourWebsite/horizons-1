
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const KeyCard = ({ keyItem, onDelete }) => {
  const maskValue = (value) => {
    if (!value || value.length < 4) return '••••';
    return '••••' + value.slice(-4);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(keyItem.key_value);
      toast.success('Key copied to clipboard');
    } catch (err) {
      toast.error('Failed to copy key');
    }
  };

  return (
    <Card className="transition-all duration-200 hover:shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg mb-1 truncate">{keyItem.key_name}</h3>
            <p className="text-sm text-muted-foreground font-mono">{maskValue(keyItem.key_value)}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopy}
              className="transition-all duration-200 hover:bg-primary hover:text-primary-foreground"
              aria-label="Copy key"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onDelete(keyItem)}
              className="transition-all duration-200 hover:bg-destructive hover:text-destructive-foreground"
              aria-label="Delete key"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default KeyCard;

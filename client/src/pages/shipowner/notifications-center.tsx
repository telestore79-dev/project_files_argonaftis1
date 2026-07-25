import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Bell, Mail, MessageSquare, AlertTriangle, CheckCircle, Clock, Send, Plus, Filter } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { el } from "date-fns/locale";

interface Notification {
  id: number;
  type: "booking" | "payment" | "system" | "agency" | "alert";
  title: string;
  message: string;
  priority: "low" | "medium" | "high" | "urgent";
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
  metadata?: {
    agencyName?: string;
    bookingId?: number;
    amount?: number;
  };
}

interface MessageTemplate {
  id: number;
  name: string;
  subject: string;
  content: string;
  type: "booking_confirmation" | "payment_reminder" | "general" | "promotional";
}

export default function NotificationsCenter() {
  const { toast } = useToast();
  const [filter, setFilter] = useState("all");
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [messageData, setMessageData] = useState({
    subject: "",
    content: "",
    type: "general",
    templateId: ""
  });

  // Φόρτωση ειδοποιήσεων
  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/shipowner/notifications", filter],
    retry: 2,
  });

  // Φόρτωση προτύπων μηνυμάτων
  const { data: templates } = useQuery<MessageTemplate[]>({
    queryKey: ["/api/shipowner/message-templates"],
    retry: 2,
  });

  // Φόρτωση πρακτορείων για αποστολή μηνυμάτων
  const { data: agencies } = useQuery({
    queryKey: ["/api/shipowner/agencies"],
    retry: 2,
  });

  // Σήμανση ειδοποίησης ως διαβασμένη
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      const response = await apiRequest("PUT", `/api/shipowner/notifications/${notificationId}/read`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shipowner/notifications"] });
    },
  });

  // Αποστολή μηνύματος
  const sendMessageMutation = useMutation({
    mutationFn: async (data: typeof messageData & { recipients: string[] }) => {
      const response = await apiRequest("POST", "/api/shipowner/send-message", data);
      return response.json();
    },
    onSuccess: () => {
      setIsMessageDialogOpen(false);
      resetMessageForm();
      toast({
        title: "Μήνυμα στάλθηκε!",
        description: "Το μήνυμα εστάλη επιτυχώς στους παραλήπτες.",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η αποστολή του μηνύματος.",
      });
    },
  });

  const resetMessageForm = () => {
    setMessageData({
      subject: "",
      content: "",
      type: "general",
      templateId: ""
    });
    setSelectedRecipients([]);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessageMutation.mutate({
      ...messageData,
      recipients: selectedRecipients
    });
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates?.find(t => t.id.toString() === templateId);
    if (template) {
      setMessageData({
        ...messageData,
        templateId,
        subject: template.subject,
        content: template.content,
        type: template.type
      });
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "booking":
        return <MessageSquare className="h-4 w-4" />;
      case "payment":
        return <CheckCircle className="h-4 w-4" />;
      case "alert":
        return <AlertTriangle className="h-4 w-4" />;
      case "system":
        return <Bell className="h-4 w-4" />;
      default:
        return <Mail className="h-4 w-4" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "urgent":
        return <Badge className="bg-red-100 text-red-800">Επείγον</Badge>;
      case "high":
        return <Badge className="bg-orange-100 text-orange-800">Υψηλή</Badge>;
      case "medium":
        return <Badge className="bg-yellow-100 text-yellow-800">Μέτρια</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Χαμηλή</Badge>;
    }
  };

  const filteredNotifications = notifications?.filter(n => {
    if (filter === "all") return true;
    if (filter === "unread") return !n.isRead;
    return n.type === filter;
  });

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Κέντρο Ειδοποιήσεων</h1>
        </div>
        <div className="grid gap-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            Κέντρο Ειδοποιήσεων
            {unreadCount > 0 && (
              <Badge className="bg-red-100 text-red-800">{unreadCount} νέα</Badge>
            )}
          </h1>
          <p className="text-muted-foreground">
            Διαχειριστείτε ειδοποιήσεις και επικοινωνήστε με τα πρακτορεία
          </p>
        </div>
        
        <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Send className="h-4 w-4 mr-2" />
              Νέο Μήνυμα
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Αποστολή Μηνύματος</DialogTitle>
              <DialogDescription>
                Στείλτε μήνυμα στα συνεργαζόμενα πρακτορεία
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSendMessage} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Πρότυπο Μηνύματος</label>
                  <Select value={messageData.templateId} onValueChange={handleTemplateSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Επιλέξτε πρότυπο (προαιρετικό)" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates?.map((template) => (
                        <SelectItem key={template.id} value={template.id.toString()}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Τύπος Μηνύματος</label>
                  <Select value={messageData.type} onValueChange={(value) => setMessageData({...messageData, type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">Γενικό</SelectItem>
                      <SelectItem value="booking_confirmation">Επιβεβαίωση Κράτησης</SelectItem>
                      <SelectItem value="payment_reminder">Υπενθύμιση Πληρωμής</SelectItem>
                      <SelectItem value="promotional">Προωθητικό</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Παραλήπτες</label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {agencies?.map((agency: any) => (
                    <label key={agency.id} className="flex items-center space-x-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedRecipients.includes(agency.id.toString())}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedRecipients([...selectedRecipients, agency.id.toString()]);
                          } else {
                            setSelectedRecipients(selectedRecipients.filter(id => id !== agency.id.toString()));
                          }
                        }}
                        className="rounded"
                      />
                      <span>{agency.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Θέμα *</label>
                <Input
                  value={messageData.subject}
                  onChange={(e) => setMessageData({...messageData, subject: e.target.value})}
                  placeholder="Θέμα μηνύματος"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Περιεχόμενο *</label>
                <Textarea
                  value={messageData.content}
                  onChange={(e) => setMessageData({...messageData, content: e.target.value})}
                  placeholder="Περιεχόμενο μηνύματος..."
                  rows={6}
                  required
                />
              </div>
              
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsMessageDialogOpen(false)}
                  className="w-full"
                >
                  Ακύρωση
                </Button>
                <Button
                  type="submit"
                  disabled={sendMessageMutation.isPending || selectedRecipients.length === 0}
                  className="w-full"
                >
                  {sendMessageMutation.isPending ? "Αποστολή..." : "Αποστολή Μηνύματος"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Φίλτρα */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
        >
          <Filter className="h-4 w-4 mr-1" />
          Όλες ({notifications?.length || 0})
        </Button>
        <Button
          variant={filter === "unread" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("unread")}
        >
          Μη αναγνωσμένες ({unreadCount})
        </Button>
        <Button
          variant={filter === "booking" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("booking")}
        >
          Κρατήσεις
        </Button>
        <Button
          variant={filter === "payment" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("payment")}
        >
          Πληρωμές
        </Button>
        <Button
          variant={filter === "alert" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("alert")}
        >
          Ειδοποιήσεις
        </Button>
      </div>

      {/* Λίστα ειδοποιήσεων */}
      <div className="space-y-4">
        {filteredNotifications?.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Δεν υπάρχουν ειδοποιήσεις</h3>
              <p className="text-muted-foreground">
                Όλες οι ειδοποιήσεις θα εμφανιστούν εδώ
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications?.map((notification) => (
            <Card 
              key={notification.id} 
              className={`cursor-pointer transition-colors ${
                !notification.isRead ? 'bg-blue-50 border-blue-200' : ''
              }`}
              onClick={() => !notification.isRead && markAsReadMutation.mutate(notification.id)}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-full ${
                      notification.type === 'alert' ? 'bg-red-100 text-red-600' :
                      notification.type === 'payment' ? 'bg-green-100 text-green-600' :
                      notification.type === 'booking' ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="text-base">{notification.title}</CardTitle>
                        {getPriorityBadge(notification.priority)}
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full" />
                        )}
                      </div>
                      <CardDescription>{notification.message}</CardDescription>
                      {notification.metadata && (
                        <div className="mt-2 text-xs text-muted-foreground">
                          {notification.metadata.agencyName && `Πρακτορείο: ${notification.metadata.agencyName}`}
                          {notification.metadata.bookingId && ` • Κράτηση: #${notification.metadata.bookingId}`}
                          {notification.metadata.amount && ` • Ποσό: €${notification.metadata.amount}`}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatDistanceToNow(new Date(notification.createdAt), { 
                      addSuffix: true, 
                      locale: el 
                    })}
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
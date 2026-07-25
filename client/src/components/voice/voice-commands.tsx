import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VoiceCommandsProps {
  onVoiceCommand: (command: string, value: string) => void;
  isEnabled?: boolean;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((this: SpeechRecognition, ev: any) => any) | null;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognition, ev: any) => any) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export function VoiceCommands({ onVoiceCommand, isEnabled = true }: VoiceCommandsProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [lastCommand, setLastCommand] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
      setIsSupported(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      if (recognitionRef.current) {
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'el-GR';

        recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
          const transcript = event.results[0][0].transcript.toLowerCase();
          setTranscript(transcript);
          processVoiceCommand(transcript);
        };

        recognitionRef.current.onstart = () => {
          setIsListening(true);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current.onerror = (event) => {
          console.error('Speech recognition error:', event);
          setIsListening(false);
          toast({
            title: "Σφάλμα αναγνώρισης φωνής",
            description: "Παρακαλώ δοκιμάστε ξανά",
            variant: "destructive",
          });
        };
      }
    }
  }, []);

  const processVoiceCommand = (transcript: string) => {
    setLastCommand(transcript);
    
    // Εντολές για επιλογή προορισμού
    if (transcript.includes("προορισμός") || transcript.includes("δρομολόγιο")) {
      if (transcript.includes("τεστ")) {
        onVoiceCommand("destination", "22");
        toast({
          title: "Φωνητική εντολή",
          description: "Επιλέχθηκε προορισμός: ΤΕΣΤ ΔΡΟΜΟΛΟΓΙΟ",
        });
      }
    }
    
    // Εντολές για ημερομηνία
    else if (transcript.includes("ημερομηνία") || transcript.includes("σήμερα")) {
      const today = new Date().toISOString().split('T')[0];
      onVoiceCommand("date", today);
      toast({
        title: "Φωνητική εντολή",
        description: "Επιλέχθηκε σημερινή ημερομηνία",
      });
    }
    else if (transcript.includes("αύριο")) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      onVoiceCommand("date", tomorrow.toISOString().split('T')[0]);
      toast({
        title: "Φωνητική εντολή",
        description: "Επιλέχθηκε αυριανή ημερομηνία",
      });
    }
    
    // Εντολές για ώρα
    else if (transcript.includes("ώρα")) {
      // Αναγνώριση ωρών σε γραπτή μορφή
      const hourMap: { [key: string]: string } = {
        'μηδέν': '00', 'ένα': '01', 'δύο': '02', 'τρία': '03', 'τέσσερα': '04',
        'πέντε': '05', 'έξι': '06', 'εφτά': '07', 'οκτώ': '08', 'εννέα': '09',
        'δέκα': '10', 'έντεκα': '11', 'δώδεκα': '12', 'δεκατρία': '13',
        'δεκατέσσερα': '14', 'δεκαπέντε': '15', 'δεκαέξι': '16', 'δεκαεφτά': '17',
        'δεκαοκτώ': '18', 'δεκαεννέα': '19', 'είκοσι': '20', 'εικοσιένα': '21',
        'εικοσιδύο': '22', 'εικοσιτρία': '23'
      };

      // Αναζήτηση για ώρα σε αριθμητική μορφή
      const timeMatch = transcript.match(/(\d{1,2}):?(\d{0,2})/);
      if (timeMatch) {
        const hour = timeMatch[1].padStart(2, '0');
        const minute = (timeMatch[2] || '00').padStart(2, '0');
        onVoiceCommand("time", `${hour}:${minute}`);
        toast({
          title: "Φωνητική εντολή",
          description: `Επιλέχθηκε ώρα: ${hour}:${minute}`,
        });
      } else {
        // Αναζήτηση για ώρα σε γραπτή μορφή
        for (const [word, hour] of Object.entries(hourMap)) {
          if (transcript.includes(word)) {
            onVoiceCommand("time", `${hour}:00`);
            toast({
              title: "Φωνητική εντολή",
              description: `Επιλέχθηκε ώρα: ${hour}:00`,
            });
            break;
          }
        }
      }
    }
    
    // Εντολές για αριθμό επιβατών
    else if (transcript.includes("επιβάτες") || transcript.includes("άτομα")) {
      const numberMap: { [key: string]: string } = {
        'ένας': '1', 'ένα': '1', 'δύο': '2', 'τρεις': '3', 'τέσσερις': '4',
        'πέντε': '5', 'έξι': '6', 'εφτά': '7', 'οκτώ': '8', 'εννέα': '9', 'δέκα': '10'
      };

      const numberMatch = transcript.match(/(\d+)/);
      if (numberMatch) {
        const count = numberMatch[1];
        onVoiceCommand("passengers", count);
        toast({
          title: "Φωνητική εντολή",
          description: `Επιλέχθηκαν ${count} επιβάτες`,
        });
      } else {
        for (const [word, number] of Object.entries(numberMap)) {
          if (transcript.includes(word)) {
            onVoiceCommand("passengers", number);
            toast({
              title: "Φωνητική εντολή",
              description: `Επιλέχθηκαν ${number} επιβάτες`,
            });
            break;
          }
        }
      }
    }
    
    // Εντολές για στοιχεία επιβάτη
    else if (transcript.includes("όνομα")) {
      const nameMatch = transcript.match(/όνομα (.+)/);
      if (nameMatch) {
        const name = nameMatch[1].trim();
        onVoiceCommand("passengerName", name);
        toast({
          title: "Φωνητική εντολή",
          description: `Όνομα επιβάτη: ${name}`,
        });
      }
    }
    
    else if (transcript.includes("τηλέφωνο")) {
      const phoneMatch = transcript.match(/τηλέφωνο (.+)/);
      if (phoneMatch) {
        const phone = phoneMatch[1].replace(/\s+/g, '');
        onVoiceCommand("passengerPhone", phone);
        toast({
          title: "Φωνητική εντολή",
          description: `Τηλέφωνο: ${phone}`,
        });
      }
    }
    
    // Εντολή για υποβολή
    else if (transcript.includes("υποβολή") || transcript.includes("κράτηση") || transcript.includes("επιβεβαίωση")) {
      onVoiceCommand("submit", "true");
      toast({
        title: "Φωνητική εντολή",
        description: "Εκκίνηση διαδικασίας κράτησης",
      });
    }
    
    else {
      toast({
        title: "Μη αναγνωρισμένη εντολή",
        description: `Δεν κατανοήθηκε: "${transcript}"`,
        variant: "destructive",
      });
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const speakInstructions = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(
        "Μπορείτε να χρησιμοποιήσετε φωνητικές εντολές όπως: προορισμός τεστ, ημερομηνία σήμερα, ώρα οκτώ, επιβάτες δύο, όνομα Γιάννης Παπαδόπουλος, υποβολή κράτησης"
      );
      utterance.lang = 'el-GR';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  if (!isSupported || !isEnabled) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic className="h-5 w-5 text-purple-600" />
          <span className="font-medium text-purple-800">Φωνητικές Εντολές</span>
          {isListening && (
            <Badge variant="secondary" className="bg-red-100 text-red-700 animate-pulse">
              Ακούω...
            </Badge>
          )}
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={speakInstructions}
            className="border-blue-200 hover:bg-blue-50"
            title="Ακούσε οδηγίες"
          >
            <Volume2 className="h-4 w-4" />
          </Button>
          
          <Button
            variant={isListening ? "destructive" : "default"}
            size="sm"
            onClick={isListening ? stopListening : startListening}
            className={isListening ? "" : "bg-purple-600 hover:bg-purple-700"}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {isListening ? "Στάση" : "Ακούσε"}
          </Button>
        </div>
      </div>

      <div className="text-sm text-gray-600">
        <p><strong>Διαθέσιμες εντολές:</strong></p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs mt-1">
          <div>
            <li>• "προορισμός τεστ"</li>
            <li>• "ημερομηνία σήμερα/αύριο"</li>
            <li>• "ώρα οκτώ" / "ώρα 14:30"</li>
          </div>
          <div>
            <li>• "επιβάτες δύο"</li>
            <li>• "όνομα Γιάννης Παπαδόπουλος"</li>
            <li>• "υποβολή κράτησης"</li>
          </div>
        </div>
      </div>

      {lastCommand && (
        <div className="text-xs bg-white p-2 rounded border">
          <strong>Τελευταία εντολή:</strong> {lastCommand}
        </div>
      )}
    </div>
  );
}
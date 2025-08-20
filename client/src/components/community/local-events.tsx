import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Calendar, 
  MapPin, 
  Users, 
  Clock,
  Plus,
  Search,
  Filter
} from "lucide-react";

export default function LocalEvents() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const { data: events, isLoading } = useQuery({
    queryKey: ["/api/local-events"],
  });

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 gap-6">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-32 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const defaultEvents = events || [
    {
      id: '1',
      title: 'Bangkok Worldschooler Meetup',
      description: 'Monthly gathering for worldschooling families in Bangkok. Bring the kids for playground time while parents connect!',
      location: 'Lumpini Park',
      eventDate: new Date('2024-03-20T10:00:00'),
      maxAttendees: 25,
      currentAttendees: 12,
      organizer: 'Maya Chen',
      category: 'meetup',
      color: 'border-coral'
    },
    {
      id: '2',
      title: 'Thai Culture Workshop for Kids',
      description: 'Interactive workshop where children learn about Thai traditions, try traditional clothing, and make crafts.',
      location: 'Jim Thompson House',
      eventDate: new Date('2024-03-22T14:00:00'),
      maxAttendees: 15,
      currentAttendees: 8,
      organizer: 'Local Culture Center',
      category: 'educational',
      color: 'border-turquoise'
    },
    {
      id: '3',
      title: 'Science Museum Family Visit',
      description: 'Group visit to the National Science Museum with guided tour designed for homeschooling families.',
      location: 'National Science Museum',
      eventDate: new Date('2024-03-23T09:00:00'),
      maxAttendees: 30,
      currentAttendees: 18,
      organizer: 'Science Explorers Group',
      category: 'educational',
      color: 'border-sky'
    },
    {
      id: '4',
      title: 'Beach Cleanup & Marine Biology',
      description: 'Combine environmental service with marine biology education at Hua Hin beach.',
      location: 'Hua Hin Beach',
      eventDate: new Date('2024-03-24T08:00:00'),
      maxAttendees: 20,
      currentAttendees: 14,
      organizer: 'EcoFamilies Thailand',
      category: 'service',
      color: 'border-mint'
    },
    {
      id: '5',
      title: 'Cooking Class: Thai Street Food',
      description: 'Family-friendly cooking class learning to make authentic Thai street food dishes.',
      location: 'Blue Elephant Cooking School',
      eventDate: new Date('2024-03-25T11:00:00'),
      maxAttendees: 12,
      currentAttendees: 7,
      organizer: 'Blue Elephant',
      category: 'cultural',
      color: 'border-sunshine-yellow'
    },
    {
      id: '6',
      title: 'Digital Nomad Kids Coding Club',
      description: 'Weekly coding club for kids aged 8-14. Learn Scratch programming while parents network.',
      location: 'Hubud Co-working Space',
      eventDate: new Date('2024-03-26T15:00:00'),
      maxAttendees: 10,
      currentAttendees: 6,
      organizer: 'Tech Parents Bangkok',
      category: 'educational',
      color: 'border-purple-500'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Events', count: defaultEvents.length },
    { id: 'meetup', name: 'Meetups', count: defaultEvents.filter(e => e.category === 'meetup').length },
    { id: 'educational', name: 'Educational', count: defaultEvents.filter(e => e.category === 'educational').length },
    { id: 'cultural', name: 'Cultural', count: defaultEvents.filter(e => e.category === 'cultural').length },
    { id: 'service', name: 'Service', count: defaultEvents.filter(e => e.category === 'service').length }
  ];

  const filteredEvents = defaultEvents.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || event.category === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h3 className="font-nunito font-bold text-2xl mb-2" data-testid="text-events-title">
            Local Events
          </h3>
          <p className="text-gray-600" data-testid="text-events-subtitle">
            Discover educational and social events in your area
          </p>
        </div>
        <Button className="bg-coral hover:bg-red-600 text-white mt-4 md:mt-0" data-testid="button-create-event">
          <Plus className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-events"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedFilter === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedFilter(category.id)}
              className={selectedFilter === category.id ? "bg-coral hover:bg-red-600 text-white" : ""}
              data-testid={`filter-${category.id}`}
            >
              <Filter className="w-3 h-3 mr-1" />
              {category.name} ({category.count})
            </Button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredEvents.map((event, index) => (
          <Card key={event.id} className={`hover:shadow-lg transition-shadow border-l-4 ${event.color}`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="font-nunito font-bold text-lg mb-2" data-testid={`event-${index}-title`}>
                    {event.title}
                  </h4>
                  <p className="text-gray-600 text-sm mb-3" data-testid={`event-${index}-description`}>
                    {event.description}
                  </p>
                </div>
                <Badge 
                  variant="secondary" 
                  className="ml-2"
                  data-testid={`event-${index}-category`}
                >
                  {event.category}
                </Badge>
              </div>

              {/* Event Details */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span data-testid={`event-${index}-date`}>{formatDate(event.eventDate)}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span data-testid={`event-${index}-location`}>{event.location}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span data-testid={`event-${index}-attendees`}>
                    {event.currentAttendees} / {event.maxAttendees} attendees
                  </span>
                </div>
              </div>

              {/* Attendance Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Spots filled</span>
                  <span>{Math.round((event.currentAttendees / event.maxAttendees) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-coral h-2 rounded-full transition-all"
                    style={{ width: `${(event.currentAttendees / event.maxAttendees) * 100}%` }}
                    data-testid={`event-${index}-progress`}
                  ></div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500" data-testid={`event-${index}-organizer`}>
                  Organized by {event.organizer}
                </div>
                <Button 
                  size="sm"
                  className={
                    event.currentAttendees >= event.maxAttendees 
                      ? "bg-gray-400 cursor-not-allowed" 
                      : "bg-coral hover:bg-red-600 text-white"
                  }
                  disabled={event.currentAttendees >= event.maxAttendees}
                  data-testid={`event-${index}-join`}
                >
                  {event.currentAttendees >= event.maxAttendees ? 'Full' : 'Join Event'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredEvents.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h4 className="font-nunito font-bold text-lg mb-2" data-testid="text-no-events">
              No events found
            </h4>
            <p className="text-gray-600 mb-6" data-testid="text-no-events-description">
              {searchQuery || selectedFilter !== 'all' 
                ? "Try adjusting your search or filters" 
                : "Be the first to organize an event in your area!"}
            </p>
            <Button className="bg-coral hover:bg-red-600 text-white" data-testid="button-create-first-event">
              <Plus className="w-4 h-4 mr-2" />
              Create First Event
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

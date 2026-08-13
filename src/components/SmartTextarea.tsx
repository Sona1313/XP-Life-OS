"use client";

import React, { useState, useEffect, useRef, KeyboardEvent } from 'react';

const KNOWN_TAGS = ['Robotics', 'JobApp', 'Dreams5Y', 'Fitness', 'Academics', 'Diary', '1H Task', '1Y Buy'];

interface SmartTextareaProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export default function SmartTextarea({ 
  value, 
  onChange, 
  onSubmit, 
  placeholder, 
  className,
  autoFocus
}: SmartTextareaProps) {
  const [showTagMenu, setShowTagMenu] = useState(false);
  const [tagQuery, setTagQuery] = useState('');
  const [filteredTags, setFilteredTags] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle typing for autocomplete
  useEffect(() => {
    const lastHashIndex = value.lastIndexOf('#');
    
    if (lastHashIndex !== -1) {
      // Check if there is a space after the hash. If so, they finished typing the tag.
      const textAfterHash = value.slice(lastHashIndex + 1);
      if (!textAfterHash.includes(' ') && !textAfterHash.includes('\n')) {
        setShowTagMenu(true);
        setTagQuery(textAfterHash);
        const filtered = KNOWN_TAGS.filter(t => t.toLowerCase().includes(textAfterHash.toLowerCase()));
        setFilteredTags(filtered);
        setSelectedIndex(0);
        return;
      }
    }
    
    setShowTagMenu(false);
  }, [value]);

  const insertTag = (tag: string) => {
    const lastHashIndex = value.lastIndexOf('#');
    if (lastHashIndex !== -1) {
      const newText = value.slice(0, lastHashIndex) + '#' + tag + ' ';
      onChange(newText);
      setShowTagMenu(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (showTagMenu) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % (filteredTags.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + (filteredTags.length || 1)) % (filteredTags.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredTags.length > 0) {
          insertTag(filteredTags[selectedIndex]);
        } else {
          // New tag
          insertTag(tagQuery);
        }
      } else if (e.key === 'Escape') {
        setShowTagMenu(false);
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      if (onSubmit) {
        e.preventDefault();
        onSubmit();
      }
    }
  };

  return (
    <div className="relative h-full flex flex-col min-h-[100px] w-full">
      <textarea
        ref={textareaRef}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={className || "flex-1 w-full bg-transparent text-zinc-100 placeholder-zinc-600 outline-none resize-none text-lg font-sans leading-relaxed custom-scrollbar"}
        spellCheck="false"
      />
      
      {/* Autocomplete Menu */}
      {showTagMenu && (
        <div className="absolute right-2 top-2 w-64 bg-[#232326] border border-[#3f3f46] rounded-xl shadow-[0_4px_30px_rgba(0,0,0,0.8)] overflow-hidden z-[99999]">
          <div className="px-3 py-2 text-[10px] font-mono text-zinc-500 border-b border-[#3f3f46]">TAG SUGGESTIONS</div>
          <div className="max-h-48 overflow-y-auto">
            {filteredTags.length > 0 ? (
              filteredTags.map((tag, idx) => (
                <div 
                  key={tag}
                  onClick={() => insertTag(tag)}
                  className={`px-4 py-2 text-sm cursor-pointer font-sans transition-colors ${idx === selectedIndex ? 'bg-teal-500/20 text-teal-400' : 'text-zinc-300 hover:bg-[#2c2c2e]'}`}
                >
                  #{tag}
                </div>
              ))
            ) : (
              <div 
                onClick={() => insertTag(tagQuery)}
                className="px-4 py-2 text-sm cursor-pointer font-sans bg-teal-500/20 text-teal-400 transition-colors"
              >
                Create new tag: <span className="font-bold">#{tagQuery}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

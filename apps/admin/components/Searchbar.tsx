"use client";

import { Dropdown, DropdownItem } from "flowbite-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

interface SearchbarProps {
  searchKeys: string[];
  defaultSearchKey: string;
}

export default function Searchbar(props: SearchbarProps) {
  const [searchKey, setSearchKey] = useState<string>(props.defaultSearchKey);
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const sk = searchParams.get("searchKey");
    const sv = searchParams.get("searchValue");
    if (sv?.length && sk?.length) {
      setSearchKey(sk);
      const el = document.getElementById(
        "searchValue",
      ) as HTMLInputElement | null;
      if (el) {
        el.value = sv;
      }
    } else {
      const newSearchParams = new URLSearchParams(searchParams.toString());
      newSearchParams.delete("searchKey");
      newSearchParams.delete("searchValue");

      const newPathname = window.location.pathname; // Or you can use router.pathname
      const newQuery = newSearchParams.toString();
      const newUrl = `${newPathname}${newQuery ? `?${newQuery}` : ""}`;

      router.push(newUrl, { scroll: false }); // { scroll: false } is optional
    }
  }, [searchParams, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const searchValue = formData.get('searchValue') as string;
    
    const newSearchParams = new URLSearchParams(searchParams.toString());
    newSearchParams.delete("searchKey");
    newSearchParams.delete("searchValue");
    const newPathname = window.location.pathname;
    newSearchParams.set('searchKey', searchKey);
    newSearchParams.set('searchValue', searchValue);
    router.push(`${newPathname}?${newSearchParams.toString()}`);
  };

  return (
    <form className="w-full" 
            onSubmit={handleSubmit}>
      <input
        type="search"
        id="searchKey"
        name="searchKey"
        value={searchKey}
        className="hidden"
        readOnly
      />
      
      {/* Responsive Search Container */}
      <div className="flex w-full min-w-0">
                 {/* Dropdown - Search Key */}
         <div className="flex">
           <Dropdown className="rounded-r-none border-r-0 px-0 pl-2 sm:px-2 md:pr-0  lg:px-3" label={<span className="truncate">{searchKey}</span>}>
             <div className="py-0">
               {props.searchKeys.map((sk) => (
                 <DropdownItem 
                   key={sk} 
                   onClick={() => setSearchKey(sk)}
                   className="py-1 text-sm hover:bg-blue-50 focus:bg-blue-50"
                 >
                   {sk}
                 </DropdownItem>
               ))}
             </div>
           </Dropdown>
         </div>
        
        {/* Search Input */}
        <div className="flex-1 relative min-w-0">
          <input
            type="search"
            id="searchValue"
            name="searchValue"
            className="w-full rounded-none border-l-0 border-r-0 border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500"
            placeholder="Search..."
          />
        </div>
        
        {/* Submit Button */}
        <div className="flex-shrink-0">
          <button
            type="submit"
            className="rounded-l-none border border-blue-700 bg-blue-700 p-2.5 text-sm font-medium text-white hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 focus:outline-none dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 h-full"
          >
            <svg
              className="h-4 w-4"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 20 20"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
              />
            </svg>
            <span className="sr-only">Search</span>
          </button>
        </div>
      </div>
    </form>
  );
}

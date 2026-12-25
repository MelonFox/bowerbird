import {XIcon,ChevronDownIcon,ChevronUpIcon,ChevronLeftIcon,ChevronRightIcon,SearchIcon,CheckIcon} from "lucide-react"
const icons={XIcon,ChevronDownIcon,ChevronUpIcon,ChevronLeftIcon,ChevronRightIcon,SearchIcon,CheckIcon}
export function IconPlaceholder({lucide,className}){const Icon=icons[lucide];return <Icon className={className}/>}

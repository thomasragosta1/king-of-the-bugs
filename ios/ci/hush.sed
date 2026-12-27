# Apple's own error messages can name the team, which is often a person. These logs are public, so names, certificates and mail addresses go.
s/([Tt]eam|[Aa]ccount|[Pp]rovider|[Uu]ser)( named)? ["'“][^"'”]*["'”]/\1 (not shown)/g
s/(Apple |iPhone |iOS |Mac )?(Distribution|Development|Developer): [^("']*(\([A-Z0-9]+\))?/\2 certificate/g
s/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/(not shown)/g
